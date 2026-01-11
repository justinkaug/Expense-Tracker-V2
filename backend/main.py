from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.routers import expenses, accounts, categories, balances, recurring_expenses
from backend.database import engine, Base

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Expense Tracker API",
    description="Modern expense tracking application",
    version="2.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(expenses.router, prefix="/api/expenses", tags=["expenses"])
app.include_router(accounts.router, prefix="/api/accounts", tags=["accounts"])
app.include_router(categories.router, prefix="/api/categories", tags=["categories"])
app.include_router(balances.router, prefix="/api/balances", tags=["balances"])
app.include_router(recurring_expenses.router, prefix="/api/recurring-expenses", tags=["recurring-expenses"])

@app.get("/")
async def root():
    return {"message": "Expense Tracker API v2.0", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
