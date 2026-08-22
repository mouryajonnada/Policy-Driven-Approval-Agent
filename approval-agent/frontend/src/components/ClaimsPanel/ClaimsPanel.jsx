import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CATEGORIES, DEPARTMENTS, money } from '../../lib/constants'
import './ClaimsPanel.css'

/* ── Claims Table ── */
export function ClaimsTable({ claims, onChange, onDelete }) {
  return (
    <div className="table-shell">
      <table aria-label="Expense claims table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Employee</th>
            <th>Department</th>
            <th>Category</th>
            <th style={{ textAlign: 'right' }}>Amount ($)</th>
            <th style={{ textAlign: 'center' }}>Receipt</th>
            <th>Note</th>
            <th aria-label="Actions"></th>
          </tr>
        </thead>
        <AnimatePresence mode="popLayout" initial={false}>
          <tbody>
            {claims.map((c, i) => {
              const isEdge = c.note?.startsWith('★')
              return (
                <motion.tr
                  key={c.id}
                  className={isEdge ? 'edge-row' : ''}
                  layout
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.2 }}
                >
                  <td><span className="cid">{c.id}</span></td>
                  <td>
                    <input className="td-input" style={{ minWidth: 110 }}
                      value={c.employee} onChange={(e) => onChange(i, 'employee', e.target.value)} />
                  </td>
                  <td>
                    <input className="td-input" style={{ minWidth: 80 }}
                      placeholder="(none)" value={c.department}
                      onChange={(e) => onChange(i, 'department', e.target.value)} />
                  </td>
                  <td>
                    <select className="td-select" value={c.category}
                      onChange={(e) => onChange(i, 'category', e.target.value)}>
                      {CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </td>
                  <td>
                    <input type="number" className="td-input td-amt"
                      style={{ minWidth: 72, textAlign: 'right', fontFamily: "'JetBrains Mono', monospace" }}
                      value={c.amount} min={0} step={1}
                      onChange={(e) => onChange(i, 'amount', parseFloat(e.target.value) || 0)} />
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <input type="checkbox" className="receipt-cb"
                      checked={c.has_receipt}
                      onChange={(e) => onChange(i, 'has_receipt', e.target.checked)} />
                  </td>
                  <td>
                    {isEdge && <span className="edge-tag">{c.note}</span>}
                  </td>
                  <td>
                    <button className="row-del" onClick={() => onDelete(i)} aria-label={`Delete ${c.id}`}>✕</button>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </AnimatePresence>
      </table>
    </div>
  )
}

/* ── Run Button ── */
export function RunButton({ loading, onClick }) {
  return (
    <motion.button
      id="run-evaluation-btn"
      className={`btn-run${loading ? ' loading' : ''}`}
      onClick={onClick}
      disabled={loading}
      whileHover={!loading ? { scale: 1.03 } : {}}
      whileTap={!loading ? { scale: 0.98 } : {}}
      transition={{ duration: 0.15 }}
      aria-label="Run evaluation"
    >
      <span className="run-dot" />
      {loading ? 'Evaluating…' : 'Run Evaluation'}
    </motion.button>
  )
}

/* ── Add Claim Button ── */
export function AddClaimButton({ onClick }) {
  return (
    <button className="btn-add-claim" onClick={onClick}>
      + Add Claim
    </button>
  )
}
