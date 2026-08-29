@echo off
setlocal
set "ROOT=%~dp0"
cd /d "%ROOT%"

set "VENV_DIR=%ROOT%backend\.venv"
set "PYTHON_EXE=%VENV_DIR%\Scripts\python.exe"
set "NPM_EXE=C:\Program Files\nodejs\npm.cmd"
set "NODE_EXE=C:\Program Files\nodejs\node.exe"
set "NEXT_CLI=%ROOT%frontend\node_modules\next\dist\bin\next"

if not exist "%PYTHON_EXE%" (
    echo Creating Python virtual environment...
    python -m venv "%VENV_DIR%"
)

if not exist "%PYTHON_EXE%" (
    echo ERROR: Python virtual environment could not be created.
    echo Install Python and make sure the python command is available.
    pause
    exit /b 1
)

if not exist "%NPM_EXE%" (
    where npm >nul 2>&1
    if errorlevel 1 (
        echo ERROR: Node.js/npm was not found.
        echo Install Node.js from https://nodejs.org/ and run this file again.
        pause
        exit /b 1
    )
    set "NPM_EXE=npm.cmd"
)

if not exist "%NODE_EXE%" (
    where node >nul 2>&1
    if errorlevel 1 (
        echo ERROR: Node.js was not found.
        echo Install Node.js from https://nodejs.org/ and run this file again.
        pause
        exit /b 1
    )
    set "NODE_EXE=node.exe"
)

echo Installing backend dependencies...
"%PYTHON_EXE%" -m pip install -r "%ROOT%backend\requirements.txt"
if errorlevel 1 (
    echo ERROR: Backend dependency installation failed.
    pause
    exit /b 1
)

 powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 8000 -ErrorAction SilentlyContinue) { exit 1 }"
if errorlevel 1 (
    echo Backend port 8000 is already in use. Leaving the existing service running.
) else (
    start "HR Backend" /D "%ROOT%backend" cmd /k ""%PYTHON_EXE%" -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
)

if not exist "%ROOT%frontend\node_modules" (
    echo Installing frontend dependencies...
    "%NPM_EXE%" --prefix "%ROOT%frontend" install
    if errorlevel 1 (
        echo ERROR: Frontend dependency installation failed.
        pause
        exit /b 1
    )
)

if not exist "%NEXT_CLI%" (
    echo ERROR: Next.js was not installed correctly.
    echo Run "%NPM_EXE%" --prefix "%ROOT%frontend" install and try again.
    pause
    exit /b 1
)

powershell -NoProfile -Command "if (Get-NetTCPConnection -State Listen -LocalPort 3000 -ErrorAction SilentlyContinue) { exit 1 }"
if errorlevel 1 (
    echo Frontend port 3000 is already in use. Leaving the existing service running.
) else (
    start "HR Frontend" /D "%ROOT%frontend" cmd /k ""%NODE_EXE%" "%NEXT_CLI%" dev -p 3000"
)

echo.
echo Started the HR Analytics POC.
echo Backend: http://localhost:8000/docs
echo Frontend: http://localhost:3000
echo.
echo Close the two service windows to stop the application.
