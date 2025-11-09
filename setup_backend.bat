@echo off
echo ========================================
echo AURA Backend - Initial Setup
echo ========================================
echo.

cd /d "%~dp0aura_backend"

echo [1/4] Creating virtual environment...
python -m venv venv
if %errorlevel% neq 0 (
    echo ERROR: Failed to create virtual environment.
    echo Please ensure Python 3.10+ is installed.
    pause
    exit /b 1
)
echo Virtual environment created successfully.
echo.

echo [2/4] Activating virtual environment...
call venv\Scripts\activate
echo.

echo [3/4] Installing dependencies...
pip install --upgrade pip
pip install fastapi uvicorn motor pymongo redis pydantic pydantic-settings python-jose[cryptography] passlib[bcrypt] python-multipart deepgram-sdk google-generativeai python-dotenv aiofiles
if %errorlevel% neq 0 (
    echo ERROR: Failed to install dependencies.
    pause
    exit /b 1
)
echo Dependencies installed successfully.
echo.

echo [4/4] Setting up environment file...
if not exist ".env" (
    if exist ".env.example" (
        copy .env.example .env
        echo .env file created from .env.example
        echo IMPORTANT: Please edit .env and add your API keys!
    ) else (
        echo WARNING: .env.example not found. Please create .env manually.
    )
) else (
    echo .env file already exists.
)
echo.

echo ========================================
echo Backend setup complete!
echo ========================================
echo.
echo Next steps:
echo 1. Edit aura_backend\.env and add your API keys
echo 2. Ensure MongoDB is installed and running
echo 3. Run start_dev.bat to start the application
echo.
pause
