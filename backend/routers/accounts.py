from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend import models, schemas
from backend.logger import get_logger

logger = get_logger("accounts")
router = APIRouter()

@router.get("/", response_model=List[schemas.AccountWithCategory])
def get_accounts(
    category_id: int = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all active accounts, optionally filtered by category"""
    query = db.query(models.Account).filter(models.Account.is_active == True)
    if category_id:
        query = query.filter(models.Account.category_id == category_id)
    return query.offset(skip).limit(limit).all()

@router.post("/", response_model=schemas.Account)
def create_account(account: schemas.AccountCreate, db: Session = Depends(get_db)):
    """Create a new account or reactivate if it exists but is inactive"""
    logger.info(f"Creating account - name: {account.name}, category_id: {account.category_id}")
    # Check if account already exists
    existing = db.query(models.Account).filter(models.Account.name == account.name).first()
    if existing:
        if existing.is_active:
            logger.warning(f"Account already exists and is active: {account.name}")
            raise HTTPException(status_code=400, detail="Account already exists")
        else:
            # Reactivate the inactive account and update its properties
            logger.info(f"Reactivating inactive account: {account.name}")
            existing.is_active = True
            existing.category_id = account.category_id
            existing.credit_limit = account.credit_limit
            existing.is_credit_card = account.is_credit_card
            db.commit()
            db.refresh(existing)
            logger.info(f"Account reactivated successfully - ID: {existing.id}, name: {existing.name}")
            return existing
    
    # Verify category exists and is active
    category = db.query(models.Category).filter(
        models.Category.id == account.category_id,
        models.Category.is_active == True
    ).first()
    if not category:
        raise HTTPException(status_code=404, detail="Category not found or inactive")
    
    db_account = models.Account(**account.model_dump())
    db.add(db_account)
    db.commit()
    db.refresh(db_account)
    logger.info(f"Account created successfully - ID: {db_account.id}, name: {db_account.name}")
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
    """Soft delete an account - marks as inactive so it won't appear in dropdowns but historical data is preserved"""
    logger.info(f"Soft deleting account - ID: {account_id}")
    db_account = db.query(models.Account).filter(models.Account.id == account_id).first()
    if db_account is None:
        logger.warning(f"Account not found for deletion: {account_id}")
        raise HTTPException(status_code=404, detail="Account not found")
    
    # Soft delete: mark as inactive instead of deleting
    # Historical expenses will still reference this account and show its name
    db_account.is_active = False
    db.commit()
    logger.info(f"Account soft deleted successfully - ID: {account_id}")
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

@router.patch("/{account_id}/category", response_model=schemas.Account)
def update_account_category(account_id: int, category_id: int, db: Session = Depends(get_db)):
    """Change the category of an account"""
    logger.info(f"Updating account {account_id} category to {category_id}")
    
    db_account = db.query(models.Account).filter(models.Account.id == account_id).first()
    if db_account is None:
        logger.warning(f"Account not found: {account_id}")
        raise HTTPException(status_code=404, detail="Account not found")
    
    # Verify new category exists and is active
    db_category = db.query(models.Category).filter(
        models.Category.id == category_id,
        models.Category.is_active == True
    ).first()
    if db_category is None:
        logger.warning(f"Category not found or inactive: {category_id}")
        raise HTTPException(status_code=404, detail="Category not found or inactive")
    
    old_category_id = db_account.category_id
    db_account.category_id = category_id
    db.commit()
    db.refresh(db_account)
    logger.info(f"Account {account_id} category changed from {old_category_id} to {category_id}")
    return db_account
