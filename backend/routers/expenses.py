from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from datetime import date, datetime
from backend.database import get_db
from backend import models, schemas
from backend.logger import get_logger

logger = get_logger("expenses")
router = APIRouter()

@router.get("/", response_model=List[schemas.ExpenseWithAccount])
def get_expenses(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None),
    account_id: Optional[int] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all expenses with optional filtering by month, year, and account"""
    logger.info(f"Fetching expenses - month: {month}, year: {year}, account_id: {account_id}")
    query = db.query(models.Expense).options(
        joinedload(models.Expense.account).joinedload(models.Account.category)
    ).join(models.Account).filter(models.Account.is_active == True)
    
    if month and year:
        query = query.filter(
            models.Expense.date >= date(year, month, 1)
        )
        # Handle end of month
        if month == 12:
            query = query.filter(models.Expense.date < date(year + 1, 1, 1))
        else:
            query = query.filter(models.Expense.date < date(year, month + 1, 1))
    
    if account_id:
        query = query.filter(models.Expense.account_id == account_id)
    
    expenses = query.order_by(models.Expense.date.desc()).offset(skip).limit(limit).all()
    logger.info(f"Retrieved {len(expenses)} expenses")
    return expenses

@router.post("/", response_model=schemas.Expense)
def create_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    """Create a new expense"""
    logger.info(f"Creating expense - account_id: {expense.account_id}, amount: {expense.amount_payed}")
    # Verify account exists
    account = db.query(models.Account).filter(models.Account.id == expense.account_id).first()
    if not account:
        logger.warning(f"Account not found: {expense.account_id}")
        raise HTTPException(status_code=404, detail="Account not found")
    
    # Create expense
    db_expense = models.Expense(**expense.model_dump())
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    logger.info(f"Expense created successfully - ID: {db_expense.id}")
    return db_expense

@router.get("/{expense_id}", response_model=schemas.ExpenseWithAccount)
def get_expense(expense_id: int, db: Session = Depends(get_db)):
    """Get a specific expense by ID"""
    expense = db.query(models.Expense).options(
        joinedload(models.Expense.account).joinedload(models.Account.category)
    ).filter(models.Expense.id == expense_id).first()
    if expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    return expense

@router.put("/{expense_id}", response_model=schemas.Expense)
def update_expense(expense_id: int, expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    """Update an expense"""
    db_expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if db_expense is None:
        raise HTTPException(status_code=404, detail="Expense not found")
    
    for key, value in expense.model_dump().items():
        setattr(db_expense, key, value)
    
    db.commit()
    db.refresh(db_expense)
    return db_expense

@router.delete("/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    """Delete an expense"""
    logger.info(f"Deleting expense - ID: {expense_id}")
    db_expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if db_expense is None:
        logger.warning(f"Expense not found for deletion: {expense_id}")
        raise HTTPException(status_code=404, detail="Expense not found")
    
    db.delete(db_expense)
    db.commit()
    logger.info(f"Expense deleted successfully - ID: {expense_id}")
    return {"message": "Expense deleted successfully"}

@router.get("/analytics/monthly-comparison", response_model=List[schemas.MonthlyComparison])
def get_monthly_comparison(
    current_month: int = Query(..., ge=1, le=12),
    current_year: int = Query(...),
    db: Session = Depends(get_db)
):
    """Compare current month spending with previous month by account"""
    # Calculate previous month
    if current_month == 1:
        prev_month = 12
        prev_year = current_year - 1
    else:
        prev_month = current_month - 1
        prev_year = current_year
    
    # Get all accounts
    accounts = db.query(models.Account).all()
    comparisons = []
    
    for account in accounts:
        # Current month total
        current_start = date(current_year, current_month, 1)
        current_end = date(current_year, current_month + 1, 1) if current_month < 12 else date(current_year + 1, 1, 1)
        current_total = db.query(models.Expense).filter(
            models.Expense.account_id == account.id,
            models.Expense.date >= current_start,
            models.Expense.date < current_end
        ).with_entities(models.Expense.amount_payed).all()
        current_sum = sum([e[0] for e in current_total]) if current_total else 0.0
        
        # Previous month total
        prev_start = date(prev_year, prev_month, 1)
        prev_end = date(prev_year, prev_month + 1, 1) if prev_month < 12 else date(prev_year + 1, 1, 1)
        prev_total = db.query(models.Expense).filter(
            models.Expense.account_id == account.id,
            models.Expense.date >= prev_start,
            models.Expense.date < prev_end
        ).with_entities(models.Expense.amount_payed).all()
        prev_sum = sum([e[0] for e in prev_total]) if prev_total else 0.0
        
        comparisons.append(schemas.MonthlyComparison(
            account_name=account.name,
            current_month=current_sum,
            previous_month=prev_sum,
            difference=current_sum - prev_sum
        ))
    
    return comparisons
