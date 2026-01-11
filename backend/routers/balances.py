from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend import models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.Balance])
def get_balances(year: int = None, skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all balances, optionally filtered by year"""
    query = db.query(models.Balance)
    if year:
        query = query.filter(models.Balance.year == year)
    return query.offset(skip).limit(limit).all()

@router.post("/", response_model=schemas.Balance)
def create_or_update_balance(balance: schemas.BalanceCreate, db: Session = Depends(get_db)):
    """Create or update balance for a specific month/year"""
    try:
        print(f"[BALANCE UPDATE] Received data: {balance}")
        
        # Check if balance already exists
        existing = db.query(models.Balance).filter(
            models.Balance.month == balance.month,
            models.Balance.year == balance.year
        ).first()
        
        if existing:
            # Update existing balance
            print(f"[BALANCE UPDATE] Updating existing balance ID {existing.id}")
            existing.savings_balance = balance.savings_balance
            existing.checking_balance = balance.checking_balance
            db.commit()
            db.refresh(existing)
            print(f"[BALANCE UPDATE] Successfully updated: {existing}")
            return existing
        else:
            # Create new balance
            print(f"[BALANCE UPDATE] Creating new balance")
            db_balance = models.Balance(**balance.model_dump())
            db.add(db_balance)
            db.commit()
            db.refresh(db_balance)
            print(f"[BALANCE UPDATE] Successfully created: {db_balance}")
            return db_balance
    except Exception as e:
        print(f"[BALANCE UPDATE ERROR] {str(e)}")
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to update balance: {str(e)}")

@router.get("/{month}/{year}", response_model=schemas.Balance)
def get_balance_by_month(month: str, year: int, db: Session = Depends(get_db)):
    """Get balance for a specific month and year"""
    balance = db.query(models.Balance).filter(
        models.Balance.month == month,
        models.Balance.year == year
    ).first()
    
    if balance is None:
        raise HTTPException(status_code=404, detail="Balance not found for this month/year")
    return balance

@router.delete("/{balance_id}")
def delete_balance(balance_id: int, db: Session = Depends(get_db)):
    """Delete a balance record"""
    db_balance = db.query(models.Balance).filter(models.Balance.id == balance_id).first()
    if db_balance is None:
        raise HTTPException(status_code=404, detail="Balance not found")
    
    db.delete(db_balance)
    db.commit()
    return {"message": "Balance deleted successfully"}
