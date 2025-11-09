@echo off
echo ========================================
echo AURA AI Life Hub - Development Startup
echo ========================================
echo.

REM Check if MongoDB is running
echo [1/4] Checking MongoDB...
sc query MongoDB | find "RUNNING" >nul
if %errorlevel% neq 0 (
    echo MongoDB is not running. Starting MongoDB...
    net start MongoDB
    if %errorlevel% neq 0 (
        echo ERROR: Failed to start MongoDB. Please start it manually.
        pause
        exit /b 1
    )
) else (
    echo MongoDB is already running.
)
echo.

REM Start Backend
echo [2/4] Starting Backend Server...
cd /d "%~dp0aura_backend"
if not exist "venv\" (
    echo ERROR: Virtual environment not found. Please run setup_backend.bat first.
    pause
    exit /b 1
)

start "AURA Backend" cmd /k "venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
echo Backend starting on http://localhost:8000
timeout /t 3 /nobreak >nul
echo.

REM Start Frontend
echo [3/4] Starting Frontend Server...
cd /d "%~dp0aura-web"
if not exist "node_modules\" (
    echo ERROR: Node modules not found. Please run 'npm install' first.
    pause
    exit /b 1
)

start "AURA Frontend" cmd /k "npm run dev"
echo Frontend starting on http://localhost:3000
echo.

echo [4/4] Opening browser...
timeout /t 5 /nobreak >nul
start http://localhost:3000

echo.
echo ========================================
echo AURA is now running!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo.
echo Press any key to stop all servers...
pause >nul

REM Stop servers
taskkill /FI "WindowTitle eq AURA Backend*" /T /F >nul 2>&1
taskkill /FI "WindowTitle eq AURA Frontend*" /T /F >nul 2>&1

echo.
echo All servers stopped.
pause
