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
echo ""

# Check if logs directory exists, create it if it doesn't
echo "Checking logs directory..."
if [ ! -d "logs" ]; then
    echo "Creating logs directory..."
    mkdir -p logs
    echo "Logs directory created successfully."
else
    echo "Logs directory already exists."
fi
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "WARNING: Node.js is not installed or not in PATH"
    echo "The frontend requires Node.js to run."
    echo ""
    echo "Please install Node.js from: https://nodejs.org/"
    echo ""
    echo "Or use your package manager:"
    echo "  - Ubuntu/Debian: sudo apt-get install nodejs npm"
    echo "  - macOS (Homebrew): brew install node"
    echo "  - Fedora: sudo dnf install nodejs"
    echo ""
    echo "Starting backend only..."
    echo ""
    $PYTHON_CMD start.py &
    BACKEND_PID=$!
    sleep 3
    
    # Open browser to API docs
    if [[ "$OSTYPE" == "darwin"* ]]; then
        open http://localhost:8000/docs
    elif [[ "$OSTYPE" == "linux-gnu"* ]] || [[ "$OSTYPE" == "linux" ]]; then
        xdg-open http://localhost:8000/docs 2>/dev/null || sensible-browser http://localhost:8000/docs 2>/dev/null
    fi
    
    echo "Backend started. API Documentation opened."
    echo "Install Node.js to run the frontend."
    echo "Press Ctrl+C to stop the server."
    wait $BACKEND_PID
    exit 0
fi

echo "Backend will start on http://localhost:8000"
echo "Frontend will start on http://localhost:5173"
echo ""

# Start the Python backend in the background
echo "Starting backend..."
$PYTHON_CMD start.py &
BACKEND_PID=$!

echo ""

# Navigate to frontend and start it
if [ -d "frontend" ]; then
    echo "Setting up frontend..."
    cd frontend
    
    # Install dependencies if node_modules doesn't exist
    if [ ! -d "node_modules" ]; then
        echo "Installing frontend dependencies (this may take a moment)..."
        npm install
    fi
    
    echo "Starting frontend..."
    npm run dev &
    FRONTEND_PID=$!
    
    cd ..
else
    echo "WARNING: frontend directory not found!"
    echo "Only backend will be started."
    FRONTEND_PID=""
fi

# Wait for both servers to start
echo ""
echo "Waiting for servers to start..."
sleep 5

# Open browser to frontend
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    open http://localhost:5173
elif [[ "$OSTYPE" == "linux-gnu"* ]] || [[ "$OSTYPE" == "linux" ]]; then
    # Linux
    xdg-open http://localhost:5173 2>/dev/null || sensible-browser http://localhost:5173 2>/dev/null || echo "Please open http://localhost:5173 in your browser"
else
    echo "Please open http://localhost:5173 in your browser"
fi

echo ""
echo "================================================================"
echo "Application started successfully!"
echo "================================================================"
echo ""
echo "Frontend UI: http://localhost:5173"
echo "Backend API: http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo ""
echo "Both servers are running."
echo ""
echo "================================================================"
echo "PRESS CTRL+C TO STOP ALL SERVERS AND EXIT"
echo "================================================================"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "Stopping servers..."
    echo ""
    
    # Kill backend process group
    if [ -n "$BACKEND_PID" ]; then
        # Kill the process and its children
        kill -TERM -$BACKEND_PID 2>/dev/null || kill -TERM $BACKEND_PID 2>/dev/null
    fi
    
    # Kill frontend process group (npm and all child processes)
    if [ -n "$FRONTEND_PID" ]; then
        # Kill the entire process tree
        pkill -TERM -P $FRONTEND_PID 2>/dev/null
        kill -TERM -$FRONTEND_PID 2>/dev/null || kill -TERM $FRONTEND_PID 2>/dev/null
    fi
    
    # Kill any processes listening on frontend port 5173
    if command -v lsof &> /dev/null; then
        lsof -ti:5173 | xargs kill -TERM 2>/dev/null
    elif command -v fuser &> /dev/null; then
        fuser -k -TERM 5173/tcp 2>/dev/null
    fi
    
    # Kill any processes listening on backend port 8000
    if command -v lsof &> /dev/null; then
        lsof -ti:8000 | xargs kill -TERM 2>/dev/null
    elif command -v fuser &> /dev/null; then
        fuser -k -TERM 8000/tcp 2>/dev/null
    fi
    
    # Give processes time to terminate gracefully
    sleep 2
    
    # Force kill if still running
    if [ -n "$BACKEND_PID" ]; then
        kill -9 -$BACKEND_PID 2>/dev/null || kill -9 $BACKEND_PID 2>/dev/null
    fi
    if [ -n "$FRONTEND_PID" ]; then
        pkill -9 -P $FRONTEND_PID 2>/dev/null
        kill -9 -$FRONTEND_PID 2>/dev/null || kill -9 $FRONTEND_PID 2>/dev/null
    fi
    
    # Force kill any remaining processes on ports
    if command -v lsof &> /dev/null; then
        lsof -ti:5173 | xargs kill -9 2>/dev/null
        lsof -ti:8000 | xargs kill -9 2>/dev/null
    elif command -v fuser &> /dev/null; then
        fuser -k -9 5173/tcp 2>/dev/null
        fuser -k -9 8000/tcp 2>/dev/null
    fi
    
    echo "All servers stopped."
    echo ""
}

# Set trap to cleanup on Ctrl+C or script termination (but not normal exit)
trap cleanup INT TERM

# Wait indefinitely (until Ctrl+C)
echo "Script is running. Press Ctrl+C to stop all servers."
while true; do
    # Check if processes are still alive
    if ! kill -0 $BACKEND_PID 2>/dev/null; then
        echo "Backend process has stopped unexpectedly!"
        cleanup
        exit 1
    fi
    sleep 2
done
