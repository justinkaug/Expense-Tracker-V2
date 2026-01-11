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
!PYTHON_CMD! start.py
