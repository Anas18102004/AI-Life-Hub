@echo off
echo ========================================
echo AURA Frontend - Initial Setup
echo ========================================
echo.

cd /d "%~dp0aura-web"

echo [1/3] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed.
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js is installed.
echo.

echo [2/3] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies.
    pause
    exit /b 1
)
echo Dependencies installed successfully.
echo.

echo [3/3] Setting up environment file...
if not exist ".env.local" (
    if exist ".env.example" (
        copy .env.example .env.local
        echo .env.local file created from .env.example
    ) else (
        echo WARNING: .env.example not found. Please create .env.local manually.
    )
) else (
    echo .env.local file already exists.
)
echo.

echo ========================================
echo Frontend setup complete!
echo ========================================
echo.
echo Next steps:
echo 1. Review aura-web\.env.local (optional)
echo 2. Run start_dev.bat to start the application
echo.
pause
