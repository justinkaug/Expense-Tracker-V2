from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.database import get_db
from backend import models, schemas
from backend.logger import get_logger

logger = get_logger("categories")
router = APIRouter()

@router.get("/", response_model=List[schemas.Category])
def get_categories(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Get all active categories"""
    return db.query(models.Category).filter(models.Category.is_active == True).offset(skip).limit(limit).all()

@router.post("/", response_model=schemas.Category)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db)):
    """Create a new category or reactivate if it exists but is inactive"""
    logger.info(f"Creating category - name: {category.name}")
    # Check if category already exists
    existing = db.query(models.Category).filter(models.Category.name == category.name).first()
    if existing:
        if existing.is_active:
            logger.warning(f"Category already exists and is active: {category.name}")
            raise HTTPException(status_code=400, detail="Category already exists")
        else:
            # Reactivate the inactive category
            logger.info(f"Reactivating inactive category: {category.name}")
            existing.is_active = True
            db.commit()
            db.refresh(existing)
            logger.info(f"Category reactivated successfully - ID: {existing.id}, name: {existing.name}")
            return existing
    
    db_category = models.Category(**category.model_dump())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    logger.info(f"Category created successfully - ID: {db_category.id}, name: {db_category.name}")
    return db_category

@router.get("/{category_id}", response_model=schemas.Category)
def get_category(category_id: int, db: Session = Depends(get_db)):
    """Get a specific category by ID"""
    category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    return category

@router.put("/{category_id}", response_model=schemas.Category)
def update_category(category_id: int, category: schemas.CategoryCreate, db: Session = Depends(get_db)):
    """Update a category"""
    db_category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if db_category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    
    db_category.name = category.name
    db.commit()
    db.refresh(db_category)
    return db_category

@router.delete("/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    """Soft delete a category - only allowed if category has no active accounts"""
    logger.info(f"Attempting to soft delete category - ID: {category_id}")
    db_category = db.query(models.Category).filter(models.Category.id == category_id).first()
    if db_category is None:
        logger.warning(f"Category not found for deletion: {category_id}")
        raise HTTPException(status_code=404, detail="Category not found")
    
    # Check if category has active accounts
    active_accounts = db.query(models.Account).filter(
        models.Account.category_id == category_id,
        models.Account.is_active == True
    ).count()
    
    if active_accounts > 0:
        logger.warning(f"Cannot delete category {category_id} - has {active_accounts} active account(s)")
        raise HTTPException(
            status_code=400, 
            detail=f"Cannot delete category with {active_accounts} active account(s). Please move or delete the accounts first."
        )
    
    # Soft delete: mark as inactive
    db_category.is_active = False
    db.commit()
    logger.info(f"Category soft deleted successfully - ID: {category_id}")
    return {"message": "Category deleted successfully"}
