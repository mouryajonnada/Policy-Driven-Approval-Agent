Write-Host ""
Write-Host "  ⚖  Policy-Driven Approval Agent — Full Stack" -ForegroundColor Cyan
Write-Host "  ──────────────────────────────────────────────" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  STEP 1: Backend is starting on http://localhost:8000" -ForegroundColor Green
Write-Host "  STEP 2: cd into frontend/ and run: npm install then npm run dev" -ForegroundColor Yellow
Write-Host ""
Write-Host "  API Docs: http://localhost:8000/docs" -ForegroundColor DarkGray
Write-Host "  Frontend: http://localhost:5173" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  Press Ctrl+C to stop the backend." -ForegroundColor DarkGray
Write-Host ""

Set-Location "$PSScriptRoot\backend"
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
