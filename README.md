# Expense Tracker V2 - Production

Modern web-based expense tracking application with FastAPI backend and React frontend.

## Prerequisites

**Python 3.8 or higher** is required to run this application.

- Download Python from: https://www.python.org/downloads/
- **IMPORTANT:** During installation, check "Add Python to PATH"

To verify Python is installed:
```cmd
python --version
```

## Quick Start

### All Platforms (Recommended)

```bash
# Run the universal start script
python start.py
```

Or use the platform-specific wrapper:

**Windows:**
```cmd
start.bat
```

**Mac/Linux:**
```bash
chmod +x start.sh
./start.sh
```

The script will automatically:
- ✓ Create virtual environment (if needed)
- ✓ Install dependencies
- ✓ Initialize database (if needed)
- ✓ Start backend server

### Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
npm run build
npm run preview
```

Access the application at:
- Frontend: http://localhost:4173
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Manual Setup

If you prefer manual setup:

### Backend

```bash
# Create virtual environment
python -m venv .venv

# Activate (Windows)
.venv\Scripts\activate

# Activate (Mac/Linux)
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize database
python scripts/init_production_db.py

# Start server
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run build
npm run preview
```

## Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env` with your settings.

## Features

- 📊 Real-time expense tracking
- 💳 Multiple credit card support
- 📈 Analytics and visualizations
- 🔄 Recurring expenses
- 💰 Balance tracking
- 📱 Mobile-responsive design

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for cloud deployment options.

## System Requirements

- Python 3.12+
- Node.js 18+
- 100MB disk space

## Support

For issues or questions, check:
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide
- [CROSS_PLATFORM_OPTIONS.md](CROSS_PLATFORM_OPTIONS.md) - Platform options

## License

All rights reserved.
