from sqlalchemy import create_engine, inspect, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import os
from backend.logger import get_logger

logger = get_logger("database")

# Database URL - SQLite for development
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./expense_tracker.db")

engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

# Dependency for database sessions
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def auto_migrate_schema():
    """Automatically detect and apply schema changes on startup"""
    inspector = inspect(engine)
    
    try:
        # Check and add missing columns to categories table
        if 'categories' in inspector.get_table_names():
            categories_columns = [col['name'] for col in inspector.get_columns('categories')]
            
            if 'is_active' not in categories_columns:
                logger.info("Adding 'is_active' column to categories table")
                with engine.connect() as conn:
                    conn.execute(text("ALTER TABLE categories ADD COLUMN is_active BOOLEAN DEFAULT 1 NOT NULL"))
                    conn.commit()
                logger.info("Successfully added 'is_active' column to categories table")
        
        # Check and add missing columns to accounts table
        if 'accounts' in inspector.get_table_names():
            accounts_columns = [col['name'] for col in inspector.get_columns('accounts')]
            
            if 'is_active' not in accounts_columns:
                logger.info("Adding 'is_active' column to accounts table")
                with engine.connect() as conn:
                    conn.execute(text("ALTER TABLE accounts ADD COLUMN is_active BOOLEAN DEFAULT 1 NOT NULL"))
                    conn.commit()
                logger.info("Successfully added 'is_active' column to accounts table")
                
        logger.info("Schema migration check completed successfully")
        
    except Exception as e:
        logger.error(f"Error during auto-migration: {str(e)}")
        raise
