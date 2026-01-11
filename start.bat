@echo off
REM Windows batch wrapper for start.py

setlocal enabledelayedexpansion

REM Check if Python is available (try py first, then python)
set PYTHON_CMD=

REM Try py launcher first (preferred on Windows)
where py >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    set PYTHON_CMD=py
) else (
    REM Try python command
    where python >nul 2>nul
    if %ERRORLEVEL% EQU 0 (
        set PYTHON_CMD=python
    )
)

if "!PYTHON_CMD!"==" " (
    echo.
    echo ====================================================================
    echo ERROR: Python is not installed or not in PATH
    echo ====================================================================
    echo.
    echo This application requires Python 3.8 or higher.
    echo.
    echo Please install Python from: https://www.python.org/downloads/
    echo.
    echo IMPORTANT: During installation, check "Add Python to PATH"
    echo.
    echo Alternatively, if you have a compiled executable version,
    echo please use that instead of this script.
    echo.
    echo ====================================================================
    pause
    exit /b 1
)

REM Check Python version
for /f "tokens=2" %%v in ('!PYTHON_CMD! --version 2^>^&1') do set PYTHON_VERSION=%%v

REM Extract major and minor version numbers
for /f "tokens=1,2 delims=." %%a in ("!PYTHON_VERSION!") do (
    set PYTHON_MAJOR=%%a
    set PYTHON_MINOR=%%b
)

REM Check if version is 3.8 or higher
set VERSION_OK=0
if !PYTHON_MAJOR! GTR 3 set VERSION_OK=1
if !PYTHON_MAJOR! EQU 3 if !PYTHON_MINOR! GEQ 8 set VERSION_OK=1

if !VERSION_OK! EQU 0 (
    echo.
    echo ====================================================================
    echo ERROR: Python version !PYTHON_VERSION! is not supported
    echo ====================================================================
    echo.
    echo This application requires Python 3.8 or higher.
    echo Current version: !PYTHON_VERSION!
    echo.
    echo Please upgrade Python from: https://www.python.org/downloads/
    echo.
    echo ====================================================================
    pause
    exit /b 1
)

echo Starting application with Python !PYTHON_VERSION!...
echo.

REM Check if logs directory exists, create it if it doesn't
echo Checking logs directory...
if not exist "logs" (
    echo Creating logs directory...
    mkdir logs
    echo Logs directory created successfully.
) else (
    echo Logs directory already exists.
)
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo WARNING: Node.js is not installed or not in PATH
    echo The frontend requires Node.js to run.
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    echo Starting backend only...
    echo.
    start "Expense Tracker Backend" !PYTHON_CMD! start.py
    timeout /t 3 /nobreak >nul
    start http://localhost:8000/docs
    echo.
    echo Backend started. API Documentation opened.
    echo Install Node.js to run the frontend.
    pause
    exit /b 0
)

echo Backend will start on http://localhost:8000
echo Frontend will start on http://localhost:5173
echo.

REM Navigate to frontend and install dependencies if needed
if exist "frontend" (
    cd frontend
    
    if not exist "node_modules" (
        echo Installing frontend dependencies ^(this may take a moment^)...
        call npm install
    )
    
    cd ..
) else (
    echo WARNING: frontend directory not found!
    echo Only backend will be started.
)

REM Create cleanup script for graceful shutdown
echo @echo off > cleanup.bat
echo echo Stopping all servers... >> cleanup.bat
echo for /f "tokens=5" %%%%a in ^('netstat -aon ^| findstr :5173 ^| findstr LISTENING'^) do taskkill /F /PID %%%%a ^>nul 2^>nul >> cleanup.bat
echo for /f "tokens=5" %%%%a in ^('netstat -aon ^| findstr :8000 ^| findstr LISTENING'^) do taskkill /F /PID %%%%a ^>nul 2^>nul >> cleanup.bat
echo del cleanup.bat >> cleanup.bat

REM Set up cleanup on script exit
set CLEANUP_SCRIPT=%CD%\cleanup.bat
set CLEANUP_REGISTERED=0

REM Start backend in background
echo Starting backend...
start /B "Backend" !PYTHON_CMD! -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000

REM Start frontend in background if it exists
if exist "frontend" (
    echo Starting frontend...
    cd frontend
    start /B "Frontend" cmd /c "npm run dev"
    cd ..
)

REM Wait for servers to start
echo.
echo Waiting for servers to start...
timeout /t 5 /nobreak >nul

REM Open browser to frontend
start http://localhost:5173

echo.
echo ================================================================
echo Application started successfully!
echo ================================================================
echo.
echo Frontend UI: http://localhost:5173
echo Backend API: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
echo Both servers are running in this terminal.
echo.
echo ================================================================
echo PRESS CTRL+C OR CLOSE THIS WINDOW TO STOP ALL SERVERS
echo ================================================================
echo.

REM Keep terminal open and monitor processes
:MONITOR_LOOP
timeout /t 10 /nobreak >nul
goto MONITOR_LOOP

REM This section runs on Ctrl+C or exit
:CLEANUP
echo.
echo Stopping all servers...
echo.

REM Kill any node processes (for frontend)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173 ^| findstr LISTENING 2^>nul') do taskkill /F /PID %%a >nul 2>nul

REM Kill any Python/uvicorn processes (for backend)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING 2^>nul') do taskkill /F /PID %%a >nul 2>nul

echo All servers stopped.
echo.
