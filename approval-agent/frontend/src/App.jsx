import { useState, useCallback, useRef } from 'react'
import toast, { Toaster } from 'react-hot-toast'
import { motion, AnimatePresence } from 'framer-motion'

import Header from './components/Header/Header'
import RulesPanel from './components/RulesPanel/RulesPanel'
import { ClaimsTable, RunButton, AddClaimButton } from './components/ClaimsPanel/ClaimsPanel'
import ResultsSection from './components/Results/Results'
import GuideModal from './components/GuideModal/GuideModal'

import { useApiStatus, useParsedRules } from './hooks/useAppHooks'
import { apiEvaluate, localEvaluate } from './lib/api'
import { DEFAULT_RULES, DEFAULT_CLAIMS, genClaimId } from './lib/constants'

export default function App() {
  const [rules, setRules]         = useState([...DEFAULT_RULES])
  const [claims, setClaims]       = useState(DEFAULT_CLAIMS.map((c) => ({ ...c })))
  const [results, setResults]     = useState(null)
  const [loading, setLoading]     = useState(false)
  const [showGuide, setShowGuide] = useState(false)
  const resultsRef                = useRef(null)

  const apiStatus   = useApiStatus()
  const parsedRules = useParsedRules(rules, apiStatus)

  /* ── Rule mutations ── */
  const updateRule = useCallback((i, val) =>
    setRules((prev) => prev.map((r, idx) => (idx === i ? val : r))), [])

  const moveRule = useCallback((i, dir) =>
    setRules((prev) => {
      const a = [...prev]
      const j = i + dir
      if (j < 0 || j >= a.length) return a
      ;[a[i], a[j]] = [a[j], a[i]]
      return a
    }), [])

  const deleteRule = useCallback((i) =>
    setRules((prev) => prev.filter((_, idx) => idx !== i)), [])

  const addRule = useCallback((text) => {
    setRules((prev) => [...prev, text])
    toast.success('Rule added', { duration: 1800 })
  }, [])

  /* ── Claim mutations ── */
  const updateClaim = useCallback((i, field, val) =>
    setClaims((prev) => prev.map((c, idx) => (idx === i ? { ...c, [field]: val } : c))), [])

  const deleteClaim = useCallback((i) => {
    setClaims((prev) => prev.filter((_, idx) => idx !== i))
    setResults(null)
  }, [])

  const addClaim = useCallback(() => {
    setClaims((prev) => [...prev, {
      id: genClaimId(), employee: 'New Employee',
      department: 'Sales', category: 'Travel',
      amount: 100, has_receipt: true, note: '',
    }])
  }, [])

  /* ── Evaluation ── */
  const runEvaluation = useCallback(async () => {
    if (claims.length === 0) {
      toast.error('No claims to evaluate', { duration: 2000 })
      return
    }
    setLoading(true)
    const toastId = toast.loading('Evaluating claims…')
    try {
      let data
      if (apiStatus === 'online') {
        data = await apiEvaluate(rules, claims)
      } else {
        // small fake delay so it feels real
        await new Promise((r) => setTimeout(r, 380))
        data = localEvaluate(rules, claims)
      }
      setResults(data)
      toast.success(
        `Done — ${data.summary.APPROVE} approved, ${data.summary.REJECT} rejected, ${data.summary.ESCALATE} escalated`,
        { id: toastId, duration: 3500 }
      )
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150)
    } catch (err) {
      toast.error('Evaluation failed. Check the backend.', { id: toastId, duration: 3000 })
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [rules, claims, apiStatus])

  return (
    <>
      {/* Ambient background */}
      <div className="bg-mesh" aria-hidden="true" />
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-orb bg-orb-1" aria-hidden="true" />
      <div className="bg-orb bg-orb-2" aria-hidden="true" />
      <div className="bg-orb bg-orb-3" aria-hidden="true" />

      {/* Toast notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1a1a35',
            color: '#c4c4e0',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '10px',
            fontSize: '0.82rem',
            fontFamily: "'Inter', sans-serif",
            boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
          },
          success: { iconTheme: { primary: '#10b981', secondary: '#1a1a35' } },
          error:   { iconTheme: { primary: '#f43f5e', secondary: '#1a1a35' } },
          loading: { iconTheme: { primary: '#818cf8', secondary: '#1a1a35' } },
        }}
      />

      {/* Header */}
      <Header onGuide={() => setShowGuide(true)} apiStatus={apiStatus} />

      {/* API banner (offline only) */}
      <AnimatePresence>
        {apiStatus === 'offline' && (
          <motion.div
            className="status-banner offline"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="status-dot" />
            Backend offline — using in-browser parser.
            Run: <code style={{ marginLeft: 6 }}>python -m uvicorn main:app --reload</code>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main layout */}
      <div className="app-grid">
        <RulesPanel
          rules={rules}
          parsedRules={parsedRules}
          onUpdate={updateRule}
          onMove={moveRule}
          onDelete={deleteRule}
          onAdd={addRule}
        />

        <main className="panel-right">
          {/* Claims section */}
          <div className="rp-sec">
            <div className="rp-hd">
              <div>
                <div className="panel-title">Expense Claims</div>
                <div className="panel-sub">
                  Edit inline &nbsp;·&nbsp;
                  <span style={{ color: 'var(--es-400)' }}>★ marks edge cases</span>
                </div>
              </div>
              <div className="rp-actions">
                <AddClaimButton onClick={addClaim} />
                <RunButton loading={loading} onClick={runEvaluation} />
              </div>
            </div>

            <ClaimsTable claims={claims} onChange={updateClaim} onDelete={deleteClaim} />

            <div className="edge-note">
              <strong>Three built-in edge cases:</strong>&nbsp;
              <strong>EXP-005</strong> has no department (rules without dept constraint still fire) ·&nbsp;
              <strong>EXP-006</strong> falls in a policy gap (default ESCALATE) ·&nbsp;
              <strong>EXP-008</strong> demonstrates a receipt-rule overriding an amount-rule ranked below it
            </div>
          </div>

          {/* Results section */}
          <div ref={resultsRef}>
            <AnimatePresence>
              {results && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <ResultsSection data={results} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>

      {/* Guide modal */}
      <AnimatePresence>
        {showGuide && <GuideModal key="guide" onClose={() => setShowGuide(false)} />}
      </AnimatePresence>
    </>
  )
}
