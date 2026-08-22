import './Header.css'

export default function Header({ onGuide, apiStatus }) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="header-icon" aria-hidden="true">⚖</div>
        <div>
          <h1 className="header-title">Policy-Driven Approval Agent</h1>
          <div className="header-tagline">expense · compliance · audit trace</div>
        </div>
      </div>

      <div className="header-right">
        <ApiPill status={apiStatus} />
        <button className="btn-guide" onClick={onGuide} aria-label="Open parser guide">
          <span>📖</span>
          How to Write Rules
        </button>
      </div>
    </header>
  )
}

function ApiPill({ status }) {
  const labels = { online: 'Python API', offline: 'Offline Mode', checking: 'Connecting…' }
  return (
    <span className={`api-pill ${status}`} aria-live="polite">
      <span className="api-dot" />
      {labels[status] || 'Unknown'}
    </span>
  )
}
