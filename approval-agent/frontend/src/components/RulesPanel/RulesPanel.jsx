import { useRef, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import './RulesPanel.css'

/* ── Chip ── */
function Chip({ label, cls }) {
  return <span className={`chip ${cls}`}>{label}</span>
}

/* ── RuleCard ── */
function RuleCard({ text, index, total, parsedRule, onUpdate, onMove, onDelete }) {
  const taRef = useRef(null)

  const autoSize = () => {
    const ta = taRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${ta.scrollHeight}px`
  }

  useEffect(() => { autoSize() }, [text])

  const actionCls = parsedRule?.parse_error
    ? 'parse-error'
    : parsedRule?.action ? `action-${parsedRule.action}` : ''

  return (
    <motion.div
      className={`rule-card ${actionCls}`}
      layout
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -12, scale: 0.96 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="rule-top">
        <span className="rule-num">{String(index + 1).padStart(2, '0')}</span>
        <textarea
          ref={taRef}
          className="rule-textarea"
          rows={2}
          value={text}
          aria-label={`Rule ${index + 1}`}
          onChange={(e) => { onUpdate(index, e.target.value); setTimeout(autoSize, 0) }}
          onInput={autoSize}
          spellCheck={false}
        />
        <div className="rule-btns">
          <button
            className="rb" title="Move up"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            aria-label="Move rule up"
          >↑</button>
          <button
            className="rb" title="Move down"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            aria-label="Move rule down"
          >↓</button>
          <button
            className="rb del" title="Delete rule"
            onClick={() => onDelete(index)}
            aria-label="Delete rule"
          >✕</button>
        </div>
      </div>

      <div className="rule-chips">
        {parsedRule?.chips?.map((c, i) => (
          <motion.span
            key={`${i}-${c.label}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04, duration: 0.18 }}
          >
            <Chip label={c.label} cls={c.cls} />
          </motion.span>
        ))}
      </div>
    </motion.div>
  )
}

/* ── RulesPanel ── */
export default function RulesPanel({ rules, parsedRules, onUpdate, onMove, onDelete, onAdd }) {
  const [draft, setDraft] = useState('')

  const handleAdd = () => {
    if (!draft.trim()) return
    onAdd(draft.trim())
    setDraft('')
  }

  return (
    <aside className="panel-left">
      <div className="panel-hd">
        <div>
          <div className="panel-title">Business Rules</div>
          <div className="panel-sub">Top → bottom &nbsp;·&nbsp; first full match wins</div>
        </div>
        <span className="count-badge">{rules.length}</span>
      </div>

      <div className="rules-scroll">
        {rules.length === 0 && (
          <div className="empty-state">
            <div className="ei">📋</div>
            <p>No rules yet. Add one below.</p>
          </div>
        )}
        <AnimatePresence mode="popLayout">
          {rules.map((text, i) => (
            <RuleCard
              key={i}
              index={i}
              total={rules.length}
              text={text}
              parsedRule={parsedRules[i]}
              onUpdate={onUpdate}
              onMove={onMove}
              onDelete={onDelete}
            />
          ))}
        </AnimatePresence>
      </div>

      <div className="add-rule-bar">
        <input
          type="text"
          id="new-rule-input"
          className="add-rule-input"
          placeholder='"Approve Meals under $75 for Marketing"'
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          aria-label="New rule text"
        />
        <button className="btn-add" onClick={handleAdd} aria-label="Add rule">+ Add</button>
      </div>
    </aside>
  )
}


