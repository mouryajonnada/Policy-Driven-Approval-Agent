/**
 * Client-side rule parser — identical logic to the Python backend.
 * Used as an offline fallback when the API is unreachable.
 * Deterministic regex/keyword matching — no LLM.
 */
import { CATEGORIES, DEPARTMENTS, money } from './constants'

const OP_MAP = {
  'under': '<', 'below': '<', 'less than': '<',
  'over': '>',  'above': '>',  'more than': '>',
  'at least': '>=', 'at most': '<=',
  'exactly': '=',   'equal to': '=',
}
const OP_SYM = { '<': '< $', '>': '> $', '>=': '≥ $', '<=': '≤ $', '=': '= $' }
const OP_LBL = { '<': 'under', '>': 'over', '>=': 'at least', '<=': 'at most', '=': 'exactly' }

export function parseRule(text) {
  const t = (text || '').trim()
  const base = { original: t, action: null, category: null, amount_op: null, amount_val: null, department: null, receipt: null, parse_error: null, chips: [] }

  if (!t) {
    return { ...base, parse_error: 'Empty rule', chips: [{ label: '⚠ Empty rule', cls: 'ch-error' }] }
  }

  // 1. Action
  if (/^(auto[-\s]?approve|approve)\b/i.test(t))  base.action = 'APPROVE'
  else if (/^reject\b/i.test(t))                   base.action = 'REJECT'
  else if (/^escalate\b/i.test(t))                 base.action = 'ESCALATE'
  else {
    const err = 'Unknown action — start with Approve, Reject, or Escalate'
    return { ...base, parse_error: err, chips: [{ label: `⚠ ${err}`, cls: 'ch-error' }] }
  }

  // 2. Category (multi-word first)
  for (const cat of CATEGORIES) {
    if (new RegExp(`\\b${cat}\\b`, 'i').test(t)) { base.category = cat; break }
  }

  // 3. Amount
  const amRx = /\b(under|below|less\s+than|over|above|more\s+than|at\s+least|at\s+most|exactly|equal\s+to)\s+\$?([\d,]+(?:\.\d{1,2})?)/i
  const am = t.match(amRx)
  if (am) {
    const kw = am[1].replace(/\s+/g, ' ').toLowerCase()
    base.amount_op  = OP_MAP[kw] || '?'
    base.amount_val = parseFloat(am[2].replace(/,/g, ''))
  }

  // 4. Department
  for (const d of DEPARTMENTS) {
    if (new RegExp(`\\bfor\\s+${d}\\b`, 'i').test(t)) { base.department = d; break }
  }

  // 5. Receipt
  if (/\bwithout\s+a?\s*receipt\b/i.test(t))      base.receipt = false
  else if (/\bwith\s+a?\s*receipt\b/i.test(t))     base.receipt = true

  // Build chips
  const acls = { APPROVE: 'ch-approve', REJECT: 'ch-reject', ESCALATE: 'ch-escalate' }
  base.chips = [
    { label: base.action,    cls: acls[base.action] },
    base.category ? { label: base.category, cls: 'ch-category' } : { label: 'Any category', cls: 'ch-any' },
    (base.amount_op && base.amount_val != null)
      ? { label: (OP_SYM[base.amount_op] || base.amount_op + ' $') + money(base.amount_val), cls: 'ch-amount' }
      : { label: 'Any amount', cls: 'ch-any' },
    base.department ? { label: base.department, cls: 'ch-dept' } : { label: 'Any dept', cls: 'ch-any' },
    ...(base.receipt != null ? [{ label: base.receipt ? 'With receipt' : 'No receipt', cls: 'ch-receipt' }] : []),
  ]

  return base
}

export function evaluateClaim(claim, parsedRules) {
  for (let i = 0; i < parsedRules.length; i++) {
    const rule = parsedRules[i]
    if (rule.parse_error) continue

    const conds = []
    let allPass = true

    // Category
    if (rule.category != null) {
      const ok = claim.category.toLowerCase() === rule.category.toLowerCase()
      conds.push({ pass_: ok, detail: ok
        ? `category "${claim.category}" ✓ matches "${rule.category}"`
        : `category "${claim.category}" ✗ ≠ "${rule.category}"` })
      if (!ok) allPass = false
    }

    // Amount
    if (rule.amount_op != null && rule.amount_val != null) {
      const v = claim.amount, thr = rule.amount_val, op = rule.amount_op
      const ok = op==='<'?v<thr : op==='>'?v>thr : op==='>='?v>=thr : op==='<='?v<=thr : op==='='?v===thr : false
      const lbl = OP_LBL[op] || op
      conds.push({ pass_: ok, detail: ok
        ? `$${money(v)} ✓ is ${lbl} $${money(thr)}`
        : `$${money(v)} ✗ is NOT ${lbl} $${money(thr)}` })
      if (!ok) allPass = false
    }

    // Department
    if (rule.department != null) {
      const cd = (claim.department || '').trim()
      const ok = cd.toLowerCase() === rule.department.toLowerCase()
      conds.push({ pass_: ok, detail: ok
        ? `dept "${cd}" ✓ matches "${rule.department}"`
        : `dept "${cd || '(none)'}" ✗ ≠ "${rule.department}"` })
      if (!ok) allPass = false
    }

    // Receipt
    if (rule.receipt != null) {
      const ok = claim.has_receipt === rule.receipt
      const cr = claim.has_receipt ? 'has receipt' : 'no receipt'
      const rr = rule.receipt ? 'requires receipt' : 'requires no receipt'
      conds.push({ pass_: ok, detail: ok
        ? `claim ${cr} ✓ — rule ${rr}`
        : `claim ${cr} ✗ — rule ${rr}` })
      if (!ok) allPass = false
    }

    if (allPass) {
      if (!conds.length) conds.push({ pass_: true, detail: 'No conditions — rule applies universally' })
      return { decision: rule.action, matched_rule_text: rule.original, rule_index: i, conditions: conds }
    }
  }

  return {
    decision: 'ESCALATE',
    matched_rule_text: null,
    rule_index: -1,
    conditions: [{ pass_: null, detail: 'No policy rule matched all conditions — defaulting to ESCALATE' }],
  }
}
