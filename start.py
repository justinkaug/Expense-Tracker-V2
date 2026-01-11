#!/usr/bin/env python3
"""
Universal Start Script for Expense Tracker V2
Works on Windows, Mac, and Linux
"""
import os
import sys
import subprocess
import platform
import shutil
from pathlib import Path

def print_header(message):
    """Print formatted header"""
    print("\n" + "="*60)
    print(message)
    print("="*60 + "\n")

def run_command(command, shell=True, check=True):
    """Run a shell command"""
    try:
        result = subprocess.run(command, shell=shell, check=check, capture_output=True, text=True)
        return result.returncode == 0
    except subprocess.CalledProcessError as e:
        print(f"Error: {e}")
        return False

def check_python_version(python_cmd):
    """Check if Python version is 3.8 or higher"""
    try:
        result = subprocess.run(
            [python_cmd, "--version"],
            capture_output=True,
            text=True,
            check=True
        )
        version_str = result.stdout.strip() or result.stderr.strip()
        # Extract version number (e.g., "3.12.9" from "Python 3.12.9")
        version_parts = version_str.split()
        if len(version_parts) >= 2:
            version = version_parts[1]
            major, minor = map(int, version.split('.')[:2])
            return (major, minor), version
        return None, None
    except Exception:
        return None, None

def find_python_command():
    """Find available Python command and verify version"""
    if platform.system() == "Windows":
        # On Windows, try py launcher first, then python
        candidates = ["py", "python"]
    else:
        # On Unix-like systems, try python3 first, then python
        candidates = ["python3", "python"]
    
    for cmd in candidates:
        if shutil.which(cmd):
            version_tuple, version_str = check_python_version(cmd)
            if version_tuple:
                major, minor = version_tuple
                if major > 3 or (major == 3 and minor >= 8):
                    return cmd, version_str
                else:
                    print(f"⚠ Found {cmd} version {version_str}, but need 3.8+")
    
    return None, None

def get_python_command():
    """Get the correct Python command for the OS"""
    python_cmd, version = find_python_command()
    if not python_cmd:
        print_header("ERROR: Python 3.8+ Not Found")
        print("This application requires Python 3.8 or higher.")
        print("\nPlease install Python from: https://www.python.org/downloads/")
        if platform.system() == "Windows":
            print("\nIMPORTANT: During installation, check 'Add Python to PATH'")
        else:
            print("\nOr use your package manager:")
            print("  - Ubuntu/Debian: sudo apt-get install python3")
            print("  - macOS (Homebrew): brew install python3")
            print("  - Fedora: sudo dnf install python3")
        print("\n" + "="*60)
        sys.exit(1)
    
    print(f"✓ Using Python {version} ({python_cmd})")
    return python_cmd

def get_venv_activate():
    """Get virtual environment activation command"""
    if platform.system() == "Windows":
        return os.path.join(".venv", "Scripts", "activate")
    return os.path.join(".venv", "bin", "activate")

def get_pip_command():
    """Get pip command based on OS and venv"""
    if platform.system() == "Windows":
        return os.path.join(".venv", "Scripts", "pip.exe")
    return os.path.join(".venv", "bin", "pip")

def get_python_venv():
    """Get Python executable in venv"""
    if platform.system() == "Windows":
        return os.path.join(".venv", "Scripts", "python.exe")
    return os.path.join(".venv", "bin", "python")

def check_venv():
    """Check if virtual environment exists"""
    venv_path = Path(".venv")
    return venv_path.exists()

def create_venv():
    """Create virtual environment"""
    print("Creating virtual environment...")
    python_cmd = get_python_command()
    if run_command(f"{python_cmd} -m venv .venv"):
        print("✓ Virtual environment created")
        return True
    print("✗ Failed to create virtual environment")
    return False

def install_dependencies():
    """Install Python dependencies"""
    print("Installing Python dependencies...")
    pip_cmd = get_pip_command()
    if run_command(f'"{pip_cmd}" install -r requirements.txt'):
        print("✓ Dependencies installed")
        return True
    print("✗ Failed to install dependencies")
    return False

def check_database():
    """Check if database exists"""
    return Path("expense_tracker.db").exists()

def check_logs_directory():
    """Check if logs directory exists and create if needed"""
    logs_path = Path("logs")
    if not logs_path.exists():
        print("Logs directory not found, creating...")
        try:
            logs_path.mkdir(parents=True, exist_ok=True)
            print("✓ Logs directory created")
            return True
        except Exception as e:
            print(f"✗ Failed to create logs directory: {e}")
            return False
    else:
        print("✓ Logs directory found")
        return True

def init_database():
    """Initialize production database directly"""
    print("Initializing production database...")
    try:
        # Import required modules from the backend
        sys.path.insert(0, os.getcwd())
        from backend.database import Base, engine
        from backend import models  # Import to register all models
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        print("✓ Database initialized successfully")
        return True
    except Exception as e:
        print(f"✗ Failed to initialize database: {e}")
        print("\nPlease ensure all dependencies are installed.")
        return False

def start_backend():
    """Start the backend server"""
    print_header("STARTING BACKEND SERVER")
    python_cmd = get_python_venv()
    
    print("Backend server starting on http://localhost:8000")
    print("API Documentation: http://localhost:8000/docs")
    print("\nPress Ctrl+C to stop the server\n")
    
    # Use uvicorn from venv
    if platform.system() == "Windows":
        uvicorn_cmd = os.path.join(".venv", "Scripts", "uvicorn.exe")
    else:
        uvicorn_cmd = os.path.join(".venv", "bin", "uvicorn")
    
    try:
        subprocess.run(
            f'"{uvicorn_cmd}" backend.main:app --host 0.0.0.0 --port 8000',
            shell=True
        )
    except KeyboardInterrupt:
        print("\n\nServer stopped by user")
        sys.exit(0)

def main():
    """Main startup routine"""
    os_name = platform.system()
    
    print_header(f"Expense Tracker V2 - Production Mode ({os_name})")
    
    # Check Python version first
    python_cmd = get_python_command()
    
    # Check/create virtual environment
    if not check_venv():
        print("Virtual environment not found")
        if not create_venv():
            sys.exit(1)
    else:
        print("✓ Virtual environment found")
    
    # Install dependencies
    if not install_dependencies():
        print("\nTrying to continue anyway...")
    
    # Check/initialize database
    if not check_database():
        print("\nDatabase not found")
        user_input = input("Initialize production database? (y/n): ").lower()
        if user_input == 'y':
            if not init_database():
                sys.exit(1)
        else:
            print("⚠ Warning: Running without database initialization")
    else:
        print("✓ Database found")
    
    # Check/create logs directory
    if not check_logs_directory():
        print("⚠ Warning: Could not create logs directory, continuing anyway...")
    
    # Instructions for frontend
    print("\n" + "-"*60)
    print("FRONTEND SETUP (in another terminal):")
    print("-"*60)
    print("1. cd frontend")
    print("2. npm install")
    print("3. npm run build")
    print("4. npm run preview")
    print("-"*60 + "\n")
    
    # Start backend
    start_backend()

if __name__ == "__main__":
    main()
