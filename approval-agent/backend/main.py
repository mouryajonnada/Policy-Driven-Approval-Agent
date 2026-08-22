"""
Policy-Driven Approval Agent — FastAPI Backend
Rule parsing and claim evaluation engine.
"""
from __future__ import annotations

import re
from typing import Any, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ─────────────────────────────────────────────────────────────
#  Pydantic models
# ─────────────────────────────────────────────────────────────

class Chip(BaseModel):
    label: str
    cls: str

class ParsedRule(BaseModel):
    original: str
    action: Optional[str]         = None
    category: Optional[str]       = None
    amount_op: Optional[str]      = None   # '<' '>' '>=' '<=' '='
    amount_val: Optional[float]   = None
    department: Optional[str]     = None
    receipt: Optional[bool]       = None   # None=any | True=with | False=without
    parse_error: Optional[str]    = None
    chips: list[Chip]             = []

class Claim(BaseModel):
    id: str
    employee: str
    department: str
    category: str
    amount: float
    has_receipt: bool
    note: str = ""

class TraceEntry(BaseModel):
    pass_: Optional[bool]    = None
    detail: str

class EvalResult(BaseModel):
    claim: Claim
    decision: str
    matched_rule_text: Optional[str]
    rule_index: int          # -1 = default escalate
    conditions: list[TraceEntry]

class ParseRequest(BaseModel):
    rules: list[str]

class EvaluateRequest(BaseModel):
    rules: list[str]
    claims: list[Claim]

class EvaluateResponse(BaseModel):
    results: list[EvalResult]
    parsed_rules: list[ParsedRule]
    summary: dict[str, int]

# ─────────────────────────────────────────────────────────────
#  Constants
# ─────────────────────────────────────────────────────────────

CATEGORIES = [
    "Client Entertainment", "Office Supplies",   # multi-word first
    "Travel", "Meals", "Software", "Equipment", "Training",
]

DEPARTMENTS = [
    "Sales", "Engineering", "Marketing", "Finance",
    "HR", "Operations", "Legal", "Product",
]

OP_MAP = {
    "under": "<", "below": "<", "less than": "<",
    "over": ">",  "above": ">", "more than": ">",
    "at least": ">=", "at most": "<=",
    "exactly": "=",   "equal to": "=",
}

OP_LABEL = {"<": "under", ">": "over", ">=": "at least", "<=": "at most", "=": "exactly"}
OP_SYM   = {"<": "< $",   ">": "> $",  ">=": "≥ $",      "<=": "≤ $",     "=": "= $"}

# ─────────────────────────────────────────────────────────────
#  Rule parser — deterministic regex / keyword matching
# ─────────────────────────────────────────────────────────────

def _fmt(n: float) -> str:
    """Format a number as currency string without decimal for whole numbers."""
    if n == int(n):
        return f"{int(n):,}"
    return f"{n:,.2f}"


def parse_rule(text: str) -> ParsedRule:
    t = (text or "").strip()

    if not t:
        return ParsedRule(
            original=t,
            parse_error="Empty rule",
            chips=[Chip(label="⚠ Empty rule", cls="ch-error")],
        )

    r = ParsedRule(original=t)

    # ── 1. Action ──────────────────────────────────────────────
    if re.match(r"^(auto[-\s]?approve|approve)\b", t, re.IGNORECASE):
        r.action = "APPROVE"
    elif re.match(r"^reject\b", t, re.IGNORECASE):
        r.action = "REJECT"
    elif re.match(r"^escalate\b", t, re.IGNORECASE):
        r.action = "ESCALATE"
    else:
        r.parse_error = "Unknown action — start with Approve, Reject, or Escalate"
        r.chips = [Chip(label=f"⚠ {r.parse_error}", cls="ch-error")]
        return r

    # ── 2. Category ────────────────────────────────────────────
    for cat in CATEGORIES:
        if re.search(r"\b" + re.escape(cat) + r"\b", t, re.IGNORECASE):
            r.category = cat
            break

    # ── 3. Amount ──────────────────────────────────────────────
    am_rx = (
        r"\b(under|below|less\s+than|over|above|more\s+than|"
        r"at\s+least|at\s+most|exactly|equal\s+to)"
        r"\s+\$?([\d,]+(?:\.\d{1,2})?)"
    )
    m = re.search(am_rx, t, re.IGNORECASE)
    if m:
        kw = re.sub(r"\s+", " ", m.group(1)).lower()
        r.amount_op  = OP_MAP.get(kw, "?")
        r.amount_val = float(m.group(2).replace(",", ""))

    # ── 4. Department ──────────────────────────────────────────
    for dept in DEPARTMENTS:
        if re.search(r"\bfor\s+" + re.escape(dept) + r"\b", t, re.IGNORECASE):
            r.department = dept
            break

    # ── 5. Receipt ─────────────────────────────────────────────
    if re.search(r"\bwithout\s+a?\s*receipt\b", t, re.IGNORECASE):
        r.receipt = False
    elif re.search(r"\bwith\s+a?\s*receipt\b", t, re.IGNORECASE):
        r.receipt = True

    # ── Chips ──────────────────────────────────────────────────
    action_cls = {"APPROVE": "ch-approve", "REJECT": "ch-reject", "ESCALATE": "ch-escalate"}
    r.chips.append(Chip(label=r.action, cls=action_cls[r.action]))  # type: ignore[arg-type]

    r.chips.append(
        Chip(label=r.category, cls="ch-category")
        if r.category
        else Chip(label="Any category", cls="ch-any")
    )

    if r.amount_op and r.amount_val is not None:
        sym   = OP_SYM.get(r.amount_op, r.amount_op + " $")
        r.chips.append(Chip(label=sym + _fmt(r.amount_val), cls="ch-amount"))
    else:
        r.chips.append(Chip(label="Any amount", cls="ch-any"))

    r.chips.append(
        Chip(label=r.department, cls="ch-dept")
        if r.department
        else Chip(label="Any dept", cls="ch-any")
    )

    if r.receipt is not None:
        r.chips.append(
            Chip(label="With receipt" if r.receipt else "No receipt", cls="ch-receipt")
        )

    return r


# ─────────────────────────────────────────────────────────────
#  Claim evaluator — top-to-bottom, first-match wins
# ─────────────────────────────────────────────────────────────

def evaluate_claim(claim: Claim, parsed_rules: list[ParsedRule]) -> dict[str, Any]:
    for i, rule in enumerate(parsed_rules):
        if rule.parse_error:
            continue

        conds: list[dict] = []
        all_pass = True

        # Category
        if rule.category is not None:
            ok = claim.category.lower() == rule.category.lower()
            conds.append({"pass_": ok, "detail": (
                f'category "{claim.category}" ✓ matches "{rule.category}"'
                if ok else
                f'category "{claim.category}" ✗ ≠ "{rule.category}"'
            )})
            if not ok:
                all_pass = False

        # Amount
        if rule.amount_op and rule.amount_val is not None:
            v, thr, op = claim.amount, rule.amount_val, rule.amount_op
            ok = (
                (v < thr)  if op == "<"  else
                (v > thr)  if op == ">"  else
                (v >= thr) if op == ">=" else
                (v <= thr) if op == "<=" else
                (v == thr) if op == "="  else False
            )
            lbl = OP_LABEL.get(op, op)
            conds.append({"pass_": ok, "detail": (
                f"${_fmt(v)} ✓ is {lbl} ${_fmt(thr)}"
                if ok else
                f"${_fmt(v)} ✗ is NOT {lbl} ${_fmt(thr)}"
            )})
            if not ok:
                all_pass = False

        # Department
        if rule.department is not None:
            cd = (claim.department or "").strip()
            ok = cd.lower() == rule.department.lower()
            conds.append({"pass_": ok, "detail": (
                f'dept "{cd}" ✓ matches "{rule.department}"'
                if ok else
                f'dept "{cd or "(none)"}" ✗ ≠ "{rule.department}"'
            )})
            if not ok:
                all_pass = False

        # Receipt
        if rule.receipt is not None:
            ok   = claim.has_receipt == rule.receipt
            cr   = "has receipt" if claim.has_receipt else "no receipt"
            rr   = "requires receipt" if rule.receipt else "requires no receipt"
            conds.append({"pass_": ok, "detail": (
                f"claim {cr} ✓ — rule {rr}"
                if ok else
                f"claim {cr} ✗ — rule {rr}"
            )})
            if not ok:
                all_pass = False

        if all_pass:
            if not conds:
                conds.append({"pass_": True, "detail": "No conditions — rule applies universally"})
            return {
                "decision": rule.action,
                "matched_rule_text": rule.original,
                "rule_index": i,
                "conditions": conds,
            }

    return {
        "decision": "ESCALATE",
        "matched_rule_text": None,
        "rule_index": -1,
        "conditions": [{"pass_": None, "detail": "No policy rule matched all conditions — defaulting to ESCALATE"}],
    }


# ─────────────────────────────────────────────────────────────
#  FastAPI app
# ─────────────────────────────────────────────────────────────

app = FastAPI(title="Policy-Driven Approval Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "approval-agent-api"}


@app.post("/api/parse-rules", response_model=list[ParsedRule])
def parse_rules(req: ParseRequest):
    """Parse a list of plain-English rule strings into structured objects."""
    return [parse_rule(r) for r in req.rules]


@app.post("/api/evaluate", response_model=EvaluateResponse)
def evaluate(req: EvaluateRequest):
    """Evaluate all claims against the ordered rule list."""
    parsed_rules = [parse_rule(r) for r in req.rules]
    results: list[EvalResult] = []

    for claim in req.claims:
        ev = evaluate_claim(claim, parsed_rules)
        results.append(
            EvalResult(
                claim=claim,
                decision=ev["decision"],
                matched_rule_text=ev["matched_rule_text"],
                rule_index=ev["rule_index"],
                conditions=[TraceEntry(**c) for c in ev["conditions"]],
            )
        )

    summary = {"APPROVE": 0, "REJECT": 0, "ESCALATE": 0}
    for r in results:
        summary[r.decision] += 1

    return EvaluateResponse(results=results, parsed_rules=parsed_rules, summary=summary)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
