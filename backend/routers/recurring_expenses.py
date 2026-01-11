from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from backend import models, schemas
from backend.database import get_db

router = APIRouter()

@router.get("/", response_model=List[schemas.RecurringExpenseWithAccount])
def get_recurring_expenses(
    skip: int = 0,
    limit: int = 100,
    active_only: bool = False,
    db: Session = Depends(get_db)
):
    """Get all recurring expenses"""
    query = db.query(models.RecurringExpense)
    
    if active_only:
        query = query.filter(models.RecurringExpense.is_active == True)
    
    recurring_expenses = query.offset(skip).limit(limit).all()
    return recurring_expenses

@router.get("/{recurring_expense_id}", response_model=schemas.RecurringExpenseWithAccount)
def get_recurring_expense(recurring_expense_id: int, db: Session = Depends(get_db)):
    """Get a specific recurring expense"""
    recurring_expense = db.query(models.RecurringExpense).filter(
        models.RecurringExpense.id == recurring_expense_id
    ).first()
    
    if not recurring_expense:
        raise HTTPException(status_code=404, detail="Recurring expense not found")
    
    return recurring_expense

@router.post("/", response_model=schemas.RecurringExpense)
def create_recurring_expense(
    recurring_expense: schemas.RecurringExpenseCreate,
    db: Session = Depends(get_db)
):
    """Create a new recurring expense"""
    # Validate account exists
    account = db.query(models.Account).filter(models.Account.id == recurring_expense.account_id).first()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")
    
    # Validate frequency
    valid_frequencies = ["daily", "weekly", "monthly", "yearly"]
    if recurring_expense.frequency not in valid_frequencies:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid frequency. Must be one of: {', '.join(valid_frequencies)}"
        )
    
    # Validate day_of_month for monthly frequency
    if recurring_expense.frequency == "monthly":
        if not recurring_expense.day_of_month or recurring_expense.day_of_month < 1 or recurring_expense.day_of_month > 31:
            raise HTTPException(status_code=400, detail="day_of_month must be between 1 and 31 for monthly frequency")
    
    # Validate day_of_week for weekly frequency
    if recurring_expense.frequency == "weekly":
        if recurring_expense.day_of_week is None or recurring_expense.day_of_week < 0 or recurring_expense.day_of_week > 6:
            raise HTTPException(status_code=400, detail="day_of_week must be between 0 and 6 for weekly frequency")
    
    db_recurring_expense = models.RecurringExpense(**recurring_expense.model_dump())
    db.add(db_recurring_expense)
    db.commit()
    db.refresh(db_recurring_expense)
    
    return db_recurring_expense

@router.put("/{recurring_expense_id}", response_model=schemas.RecurringExpense)
def update_recurring_expense(
    recurring_expense_id: int,
    recurring_expense_update: schemas.RecurringExpenseUpdate,
    db: Session = Depends(get_db)
):
    """Update a recurring expense"""
    db_recurring_expense = db.query(models.RecurringExpense).filter(
        models.RecurringExpense.id == recurring_expense_id
    ).first()
    
    if not db_recurring_expense:
        raise HTTPException(status_code=404, detail="Recurring expense not found")
    
    # Update only provided fields
    update_data = recurring_expense_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_recurring_expense, key, value)
    
    db.commit()
    db.refresh(db_recurring_expense)
    
    return db_recurring_expense

@router.delete("/{recurring_expense_id}")
def delete_recurring_expense(recurring_expense_id: int, db: Session = Depends(get_db)):
    """Delete a recurring expense"""
    db_recurring_expense = db.query(models.RecurringExpense).filter(
        models.RecurringExpense.id == recurring_expense_id
    ).first()
    
    if not db_recurring_expense:
        raise HTTPException(status_code=404, detail="Recurring expense not found")
    
    db.delete(db_recurring_expense)
    db.commit()
    
    return {"message": "Recurring expense deleted successfully"}

@router.post("/{recurring_expense_id}/toggle")
def toggle_recurring_expense(recurring_expense_id: int, db: Session = Depends(get_db)):
    """Toggle active status of a recurring expense"""
    db_recurring_expense = db.query(models.RecurringExpense).filter(
        models.RecurringExpense.id == recurring_expense_id
    ).first()
    
    if not db_recurring_expense:
        raise HTTPException(status_code=404, detail="Recurring expense not found")
    
    db_recurring_expense.is_active = not db_recurring_expense.is_active
    db.commit()
    db.refresh(db_recurring_expense)
    
    return db_recurring_expense

@router.post("/generate")
def generate_due_expenses(db: Session = Depends(get_db)):
    """Generate expenses from recurring templates that are due"""
    today = datetime.now().date()
    generated_count = 0
    
    # Get all active recurring expenses
    recurring_expenses = db.query(models.RecurringExpense).filter(
        models.RecurringExpense.is_active == True
    ).all()
    
    for recurring in recurring_expenses:
        # Skip if end date has passed
        if recurring.end_date and recurring.end_date < today:
            continue
        
        # Skip if start date is in the future
        if recurring.start_date > today:
            continue
        
        # Determine if we should generate an expense
        should_generate = False
        expense_date = today
        
        if recurring.frequency == "daily":
            # Generate if not generated today
            should_generate = recurring.last_generated != today
            
        elif recurring.frequency == "weekly":
            # Generate if today is the specified day of week and not generated this week
            if today.weekday() == recurring.day_of_week:
                if not recurring.last_generated or (today - recurring.last_generated).days >= 7:
                    should_generate = True
                    
        elif recurring.frequency == "monthly":
            # Generate if today is the specified day of month and not generated this month
            if today.day == recurring.day_of_month:
                if not recurring.last_generated or (
                    recurring.last_generated.year != today.year or 
                    recurring.last_generated.month != today.month
                ):
                    should_generate = True
                    
        elif recurring.frequency == "yearly":
            # Generate if today matches start date's month and day, and not generated this year
            if today.month == recurring.start_date.month and today.day == recurring.start_date.day:
                if not recurring.last_generated or recurring.last_generated.year != today.year:
                    should_generate = True
        
        if should_generate:
            # Get account to calculate utilization
            account = db.query(models.Account).filter(models.Account.id == recurring.account_id).first()
            
            # Create the expense
            new_expense = models.Expense(
                date=expense_date,
                account_id=recurring.account_id,
                balance=0.0,  # Can be updated separately
                amount_payed=0.0,
                amount_due=recurring.amount,
                credit_card_limit=account.credit_limit if account.is_credit_card else None,
                utilization_before=0.0,  # Can be calculated
                utilization_after=0.0,   # Can be calculated
                source=recurring.source
            )
            
            db.add(new_expense)
            
            # Update last_generated date
            recurring.last_generated = today
            
            generated_count += 1
    
    db.commit()
    
    return {
        "message": f"Generated {generated_count} expenses from recurring templates",
        "count": generated_count
    }
