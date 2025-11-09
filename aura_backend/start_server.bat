@echo off
echo Starting AURA Backend Server...
echo.

cd /d "%~dp0"

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Start server
echo Starting uvicorn on http://0.0.0.0:8000
echo API Docs will be available at http://localhost:8000/docs
echo.

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
