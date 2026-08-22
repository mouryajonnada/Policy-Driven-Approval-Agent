# Policy-Driven Approval Agent

A full-stack expense policy engine featuring a Python FastAPI backend and a React 18 frontend with dark glassmorphism UI design.

## Project Overview

Policy-Driven Approval Agent processes and evaluates expense claims against custom policy rules, featuring deterministic parsing, audit trails, and offline client-side evaluation fallback.

## Project Structure

```
Supervity/
├── approval-agent/
│   ├── backend/             ← FastAPI app (rule parser + evaluator + REST API)
│   ├── frontend/            ← React 18 + Vite frontend
│   └── start.ps1            ← Launch script
└── README.md
```

## Setup & Running

### Option 1: Automated Script (PowerShell)
```powershell
.\approval-agent\start.ps1
```

### Option 2: Manual Setup

#### Backend (Python 3.9+)
```powershell
cd approval-agent/backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```
API documentation: `http://localhost:8000/docs`

#### Frontend (Node.js 18+)
```powershell
cd approval-agent/frontend
npm install
npm run dev
```
Application UI: `http://localhost:5173`

## Features & Key Design Decisions

- **Deterministic Rule Parsing**: Fast, predictable evaluation without non-deterministic AI latency.
- **First-Match-Wins Logic**: Evaluates policy rules top-to-bottom sequentially.
- **Offline Fallback Engine**: Identical JavaScript parser client-side when backend is offline.
- **Detailed Audit Trail**: Clear breakdown of condition evaluations for total transparency.
- **Modern Dark Glass UI**: Fluid glassmorphism interface built with React & Framer Motion.
