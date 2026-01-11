from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend import models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.AccountWithCategory])
def get_accounts(
    category_id: int = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all accounts, optionally filtered by category"""
    query = db.query(models.Account)
    if category_id:
        query = query.filter(models.Account.category_id == category_id)
    return query.offset(skip).limit(limit).all()

@router.post("/", response_model=schemas.Account)
def create_account(account: schemas.AccountCreate, db: Session = Depends(get_db)):
    """Create a new account"""
    # Check if account already exists
    existing = db.query(models.Account).filter(models.Account.name == account.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Account already exists")
    
    # Verify category exists
    category = db.query(models.Category).filter(models.Category.id == account.category_id).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    db_account = models.Account(**account.model_dump())
    db.add(db_account)
    db.commit()
    db.refresh(db_account)
    return db_account

@router.get("/{account_id}", response_model=schemas.AccountWithCategory)
def get_account(account_id: int, db: Session = Depends(get_db)):
    """Get a specific account by ID"""
    account = db.query(models.Account).filter(models.Account.id == account_id).first()
    if account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    return account

@router.put("/{account_id}", response_model=schemas.Account)
def update_account(account_id: int, account: schemas.AccountCreate, db: Session = Depends(get_db)):
    """Update an account"""
    db_account = db.query(models.Account).filter(models.Account.id == account_id).first()
    if db_account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    
    for key, value in account.model_dump().items():
        setattr(db_account, key, value)
    
    db.commit()
    db.refresh(db_account)
    return db_account

@router.delete("/{account_id}")
def delete_account(account_id: int, db: Session = Depends(get_db)):
    """Delete an account"""
    db_account = db.query(models.Account).filter(models.Account.id == account_id).first()
    if db_account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    
    # Check if account has expenses
    has_expenses = db.query(models.Expense).filter(models.Expense.account_id == account_id).first()
    if has_expenses:
        raise HTTPException(status_code=400, detail="Cannot delete account with existing expenses")
    
    db.delete(db_account)
    db.commit()
    return {"message": "Account deleted successfully"}

@router.patch("/{account_id}/credit-limit", response_model=schemas.Account)
def update_credit_limit(account_id: int, credit_limit: float, db: Session = Depends(get_db)):
    """Update credit limit for an account"""
    db_account = db.query(models.Account).filter(models.Account.id == account_id).first()
    if db_account is None:
        raise HTTPException(status_code=404, detail="Account not found")
    
    if credit_limit < 0:
        raise HTTPException(status_code=400, detail="Credit limit cannot be negative")
    
    db_account.credit_limit = credit_limit
    db.commit()
    db.refresh(db_account)
    return db_account
