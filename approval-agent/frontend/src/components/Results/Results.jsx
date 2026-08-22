import { motion } from 'framer-motion'
import { DECISION_META, money } from '../../lib/constants'
import { useCountUp } from '../../hooks/useAppHooks'
import './Results.css'

/* ── Animated count ── */
function Count({ target }) {
  const val = useCountUp(target)
  return <>{val}</>
}

/* ── Summary Stats ── */
function StatCard({ variant, icon, count, label, delay }) {
  return (
    <motion.div
      className={`stat-card stat-${variant}`}
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="stat-icon">{icon}</div>
      <div className="stat-body">
        <div className="stat-val"><Count target={count} /></div>
        <div className="stat-lbl">{label}</div>
      </div>
    </motion.div>
  )
}

export function SummaryStats({ summary, total }) {
  return (
    <div className="stats-grid">
      <StatCard variant="ok" icon="✓" count={summary.APPROVE || 0}  label="Approved"  delay={0.05} />
      <StatCard variant="rj" icon="✗" count={summary.REJECT  || 0}  label="Rejected"  delay={0.1} />
      <StatCard variant="es" icon="⬆" count={summary.ESCALATE|| 0}  label="Escalated" delay={0.15} />
      <StatCard variant="tt" icon="Σ" count={total}                  label="Total"     delay={0.2} />
    </div>
  )
}

/* ── Result Row ── */
function ResultRow({ result, index }) {
  const { claim, decision, matched_rule_text, rule_index, conditions } = result
  const meta = DECISION_META[decision] || DECISION_META.ESCALATE

  const recIcon = claim.has_receipt
    ? <span className="receipt-ok">✓ receipt</span>
    : <span className="receipt-no">✗ no receipt</span>

  return (
    <motion.tr
      className={`result-tr ${meta.rowCls}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.045, 0.55), duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Claim info */}
      <td>
        <span className="cid-res">{claim.id}</span>
        <div className="res-name">{claim.employee}</div>
        <div className="res-meta">
          {claim.category} · {claim.department || '(no dept)'} · ${money(claim.amount)} · {recIcon}
        </div>
      </td>

      {/* Decision badge */}
      <td>
        <span className={`badge ${meta.badgeCls}`}>{meta.label}</span>
      </td>

      {/* Rule matched */}
      <td>
        {matched_rule_text
          ? <>
              <div className="matched-rule">{matched_rule_text}</div>
              <div className="rule-cite">Rule #{rule_index + 1}</div>
            </>
          : <>
              <div className="matched-rule no-match">No matching policy</div>
              <div className="rule-cite">→ default escalate</div>
            </>
        }
      </td>

      {/* Condition trace */}
      <td>
        <div className="trace-list">
          {conditions.map((c, j) => (
            <div key={j} className="trace-item">
              <span className={`tdot ${c.pass_ === null ? 'tdot-warn' : c.pass_ ? 'tdot-pass' : 'tdot-fail'}`} />
              <span className="trace-text">{c.detail}</span>
            </div>
          ))}
        </div>
      </td>
    </motion.tr>
  )
}

/* ── Results Table ── */
export function ResultsTable({ results }) {
  return (
    <div className="table-shell">
      <table aria-label="Evaluation results">
        <thead>
          <tr>
            <th style={{ minWidth: 170 }}>Claim</th>
            <th style={{ minWidth: 120 }}>Decision</th>
            <th style={{ minWidth: 210 }}>Rule Matched</th>
            <th>Condition Trace</th>
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => <ResultRow key={i} result={r} index={i} />)}
        </tbody>
      </table>
    </div>
  )
}

/* ── Full Results Section ── */
export default function ResultsSection({ data }) {
  if (!data) return null

  const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })

  return (
    <div className="rp-sec results-section">
      <div className="results-top">
        <div className="panel-title">Evaluation Results</div>
        <div className="results-ts">{ts} &nbsp;·&nbsp; {data.results.length} claims</div>
      </div>
      <SummaryStats summary={data.summary} total={data.results.length} />
      <ResultsTable results={data.results} />
    </div>
  )
}
