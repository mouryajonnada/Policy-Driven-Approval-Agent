import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './GuideModal.css'

export default function GuideModal({ onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <AnimatePresence>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.target === e.currentTarget && onClose()}
        role="dialog"
        aria-modal="true"
        aria-label="How to Write Rules"
      >
        <motion.div
          className="modal-box"
          initial={{ opacity: 0, scale: 0.93, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="modal-top">
            <h2 className="modal-title">How to Write Rules</h2>
            <button className="modal-x" onClick={onClose} aria-label="Close modal">✕</button>
          </div>

          <p className="modal-intro">
            Each rule is a plain-English sentence parsed with <strong>regex</strong> — no AI, fully deterministic.
            Only the <strong>action</strong> keyword is required.
          </p>

          <h3>Sentence Pattern</h3>
          <div className="guide-pattern">
            [Action] &nbsp;[Category?] &nbsp;expenses &nbsp;[Amount?] &nbsp;[for Department?] &nbsp;[Receipt condition?]
          </div>

          <div className="gdivider" />

          <h3>1 · Action (required)</h3>
          <ul>
            <li><code>Approve</code> or <code>Auto-approve</code> → <strong>APPROVE</strong></li>
            <li><code>Reject</code> → <strong>REJECT</strong></li>
            <li><code>Escalate</code> → <strong>ESCALATE</strong></li>
          </ul>

          <div className="gdivider" />

          <h3>2 · Category (optional)</h3>
          <p>
            <code>Travel</code>, <code>Meals</code>, <code>Software</code>, <code>Office Supplies</code>,{' '}
            <code>Equipment</code>, <code>Training</code>, <code>Client Entertainment</code>.{' '}
            Omit for any category.
          </p>

          <div className="gdivider" />

          <h3>3 · Amount (optional)</h3>
          <ul>
            <li><code>under $X</code> / <code>below $X</code> / <code>less than $X</code> → amount &lt; X</li>
            <li><code>over $X</code> / <code>above $X</code> / <code>more than $X</code> → amount &gt; X</li>
            <li><code>at least $X</code> → ≥ X &nbsp;·&nbsp; <code>at most $X</code> → ≤ X &nbsp;·&nbsp; <code>exactly $X</code> → = X</li>
          </ul>

          <div className="gdivider" />

          <h3>4 · Department (optional)</h3>
          <p>
            Write <code>for Sales</code>, <code>for Engineering</code>, etc.
            Recognised: Sales, Engineering, Marketing, Finance, HR, Operations, Legal, Product.
          </p>

          <div className="gdivider" />

          <h3>5 · Receipt (optional)</h3>
          <p><code>with a receipt</code> or <code>without a receipt</code>. Omit to ignore receipt status.</p>

          <div className="gdivider" />

          <h3>Examples</h3>
          <div className="guide-ex">
            Auto-approve Travel expenses under $500 for Sales
            <div className="ex-lbl">→ APPROVE · Travel · &lt; $500 · Sales · any receipt</div>
          </div>
          <div className="guide-ex">
            Reject Travel expenses without a receipt
            <div className="ex-lbl">→ REJECT · Travel · any amount · any dept · no receipt</div>
          </div>
          <div className="guide-ex">
            Escalate expenses above $2,000
            <div className="ex-lbl">→ ESCALATE · any category · &gt; $2,000 · any dept · any receipt</div>
          </div>

          <div className="guide-warn">
            <strong>⚠ Rule order is critical.</strong> Rules fire top-to-bottom; the first whose
            conditions ALL pass wins — later rules are never checked. Put specific rules above general ones.
            <br /><br />
            <strong>Live demo (EXP-008):</strong> "Reject Travel without receipt" sits above
            "Auto-approve Travel under $500 for Sales". Henry Wilson's $480 Travel claim has no receipt →
            REJECT before the $500 approval rule is reached. Swap their order → APPROVE.
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
