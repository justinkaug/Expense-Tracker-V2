@echo off
REM Windows batch wrapper for start.py

REM Check if Python is available
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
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

python start.py
