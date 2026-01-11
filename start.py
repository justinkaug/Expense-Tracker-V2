#!/usr/bin/env python3
"""
Universal Start Script for Expense Tracker V2
Works on Windows, Mac, and Linux
"""
import os
import sys
import subprocess
import platform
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

def get_python_command():
    """Get the correct Python command for the OS"""
    if platform.system() == "Windows":
        return "python"
    return "python3"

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

def init_database():
    """Initialize production database"""
    print("Initializing production database...")
    python_cmd = get_python_venv()
    if run_command(f'"{python_cmd}" scripts/init_production_db.py'):
        print("✓ Database initialized")
        return True
    print("✗ Failed to initialize database")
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
