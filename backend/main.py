from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import expenses, accounts, categories, balances, recurring_expenses
from backend.database import engine, Base, auto_migrate_schema
from backend.logger import logger, get_logger
import time

# Initialize logger
app_logger = get_logger("main")

# Create database tables
app_logger.info("Initializing database tables...")
Base.metadata.create_all(bind=engine)
app_logger.info("Database tables initialized successfully")

# Run automatic schema migration
app_logger.info("Checking for schema changes...")
auto_migrate_schema()
app_logger.info("Schema migration check completed")

app = FastAPI(
    title="Expense Tracker API",
    description="Modern expense tracking application",
    version="2.0.0"
)

# Logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    
    # Log request
    app_logger.info(f"Incoming request: {request.method} {request.url.path}")
    
    try:
        response = await call_next(request)
        duration = time.time() - start_time
        
        # Log response
        app_logger.info(
            f"Request completed: {request.method} {request.url.path} - "
            f"Status: {response.status_code} - Duration: {duration:.2f}s"
        )
        return response
    except Exception as e:
        duration = time.time() - start_time
        app_logger.error(
            f"Request failed: {request.method} {request.url.path} - "
            f"Error: {str(e)} - Duration: {duration:.2f}s"
        )
        raise

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app_logger.info("CORS middleware configured")

# Include routers
app.include_router(expenses.router, prefix="/api/expenses", tags=["expenses"])
app.include_router(accounts.router, prefix="/api/accounts", tags=["accounts"])
app.include_router(categories.router, prefix="/api/categories", tags=["categories"])
app.include_router(balances.router, prefix="/api/balances", tags=["balances"])
app.include_router(recurring_expenses.router, prefix="/api/recurring-expenses", tags=["recurring-expenses"])
app_logger.info("All routers registered")

@app.get("/")
async def root():
    app_logger.debug("Root endpoint accessed")
    return {"message": "Expense Tracker API v2.0", "status": "running"}

@app.get("/health")
async def health_check():
    app_logger.debug("Health check endpoint accessed")
    return {"status": "healthy"}

@app.on_event("startup")
async def startup_event():
    app_logger.info("=" * 60)
    app_logger.info("Expense Tracker API v2.0 - Starting Up")
    app_logger.info("=" * 60)

@app.on_event("shutdown")
async def shutdown_event():
    app_logger.info("=" * 60)
    app_logger.info("Expense Tracker API v2.0 - Shutting Down")
    app_logger.info("=" * 60)
