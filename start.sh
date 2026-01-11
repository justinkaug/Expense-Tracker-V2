#!/bin/bash
# Unix/Linux/Mac shell wrapper for start.py

# Function to check Python version
check_python_version() {
    local python_cmd=$1
    local version_output
    
    # Get version string
    version_output=$($python_cmd --version 2>&1)
    
    # Extract version number (e.g., "3.12.9" from "Python 3.12.9")
    local version=$(echo "$version_output" | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')
    
    if [ -z "$version" ]; then
        return 1
    fi
    
    # Extract major and minor version
    local major=$(echo "$version" | cut -d. -f1)
    local minor=$(echo "$version" | cut -d. -f2)
    
    # Check if version is 3.8 or higher
    if [ "$major" -gt 3 ] || ([ "$major" -eq 3 ] && [ "$minor" -ge 8 ]); then
        echo "$python_cmd:$version"
        return 0
    else
        echo "$python_cmd:$version:UNSUPPORTED"
        return 1
    fi
}

# Try to find a suitable Python command
PYTHON_CMD=""
PYTHON_VERSION=""

# Try python3 first
if command -v python3 &> /dev/null; then
    result=$(check_python_version python3)
    if [ $? -eq 0 ]; then
        PYTHON_CMD="python3"
        PYTHON_VERSION=$(echo "$result" | cut -d: -f2)
    fi
fi

# If python3 not found or version not suitable, try python
if [ -z "$PYTHON_CMD" ] && command -v python &> /dev/null; then
    result=$(check_python_version python)
    if [ $? -eq 0 ]; then
        PYTHON_CMD="python"
        PYTHON_VERSION=$(echo "$result" | cut -d: -f2)
    fi
fi

# If no suitable Python found, show error
if [ -z "$PYTHON_CMD" ]; then
    echo ""
    echo "===================================================================="
    echo "ERROR: Python 3.8 or higher is not installed or not in PATH"
    echo "===================================================================="
    echo ""
    echo "This application requires Python 3.8 or higher."
    echo ""
    echo "Please install Python from: https://www.python.org/downloads/"
    echo ""
    echo "Or use your package manager:"
    echo "  - Ubuntu/Debian: sudo apt-get install python3"
    echo "  - macOS (Homebrew): brew install python3"
    echo "  - Fedora: sudo dnf install python3"
    echo ""
    echo "===================================================================="
    exit 1
fi

echo "Starting application with Python $PYTHON_VERSION..."
$PYTHON_CMD start.py
