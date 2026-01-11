from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from backend.database import Base
from datetime import datetime

class Category(Base):
    __tablename__ = "categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    accounts = relationship("Account", back_populates="category", passive_deletes=True)

class Account(Base):
    __tablename__ = "accounts"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    credit_limit = Column(Float, default=0.0)
    is_credit_card = Column(Boolean, default=False)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    category = relationship("Category", back_populates="accounts")
    expenses = relationship("Expense", back_populates="account", passive_deletes=True)

class Expense(Base):
    __tablename__ = "expenses"
    
    id = Column(Integer, primary_key=True, index=True)
    date = Column(Date, nullable=False, index=True)
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    balance = Column(Float, nullable=False)
    amount_payed = Column(Float, nullable=False)
    amount_due = Column(Float, nullable=False)
    credit_card_limit = Column(Float, nullable=True)
    utilization_before = Column(Float, nullable=True)
    utilization_after = Column(Float, nullable=True)
    source = Column(String, nullable=False)  # Checking, Savings, Other
    created_at = Column(Date, default=datetime.utcnow)
    
    # Relationships
    account = relationship("Account", back_populates="expenses")

class Balance(Base):
    __tablename__ = "balances"
    
    id = Column(Integer, primary_key=True, index=True)
    month = Column(String, nullable=False)  # e.g., "January"
    year = Column(Integer, nullable=False)
    savings_balance = Column(Float, default=0.0)
    checking_balance = Column(Float, default=0.0)
    
    # Composite unique constraint on month and year
    __table_args__ = (
        {'sqlite_autoincrement': True},
    )

class RecurringExpense(Base):
    __tablename__ = "recurring_expenses"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)  # e.g., "Netflix Subscription"
    description = Column(String, nullable=True)
    account_id = Column(Integer, ForeignKey("accounts.id"), nullable=False)
    amount = Column(Float, nullable=False)
    frequency = Column(String, nullable=False)  # daily, weekly, monthly, yearly
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=True)  # Optional end date
    day_of_month = Column(Integer, nullable=True)  # For monthly (1-31)
    day_of_week = Column(Integer, nullable=True)  # For weekly (0-6, Monday=0)
    is_active = Column(Boolean, default=True)
    source = Column(String, nullable=False, default="Checking")  # Checking, Savings, Other
    last_generated = Column(Date, nullable=True)  # Track last generation date
    created_at = Column(Date, default=datetime.utcnow)
    
    # Relationships
    account = relationship("Account")
