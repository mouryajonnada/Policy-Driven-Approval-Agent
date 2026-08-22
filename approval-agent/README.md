# Policy-Driven Approval Agent

A full-stack expense policy engine — Python FastAPI backend + React 18 frontend.

## Project Structure

```
approval-agent/
├── backend/
│   ├── main.py              ← FastAPI app (rule parser + evaluator + REST API)
│   └── requirements.txt
├── frontend/
│   ├── index.html           ← Vite entry point
│   ├── package.json
│   ├── vite.config.js       ← Proxy: /api → localhost:8000
│   └── src/
│       ├── main.jsx
│       ├── App.jsx          ← Root component, all state
│       ├── index.css        ← Global design system (dark glass theme)
│       ├── lib/
│       │   ├── constants.js ← Default data, shared helpers
│       │   ├── parser.js    ← Client-side rule parser (offline fallback)
│       │   └── api.js       ← Axios API client
│       ├── hooks/
│       │   └── useAppHooks.js
│       └── components/
│           ├── Header/
│           ├── RulesPanel/
│           ├── ClaimsPanel/
│           ├── Results/
│           └── GuideModal/
└── start.ps1
```

## Setup

### Backend (Python 3.9+)

```powershell
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend (Node.js 18+)

```powershell
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python · FastAPI · Pydantic v2 · Uvicorn |
| Frontend | React 18 · Vite · Framer Motion · Axios |
| Notifications | react-hot-toast |
| Styling | Vanilla CSS (dark glassmorphism, CSS custom properties) |
| Fonts | Inter · Lora · JetBrains Mono (Google Fonts) |

## Key Design Decisions

- **Rule parsing is deterministic** — pure regex/keyword matching, no LLM
- **First-match-wins** — rules evaluated top-to-bottom, order is critical
- **Offline fallback** — if the Python backend is unreachable, the frontend runs its own identical JS parser
- **Full audit trail** — every decision includes a per-condition trace showing exactly which conditions passed/failed
