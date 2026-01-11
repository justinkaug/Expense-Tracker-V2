from pydantic import BaseModel, ConfigDict
from datetime import date
from typing import Optional

# Category Schemas
class CategoryBase(BaseModel):
    name: str

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# Account Schemas
class AccountBase(BaseModel):
    name: str
    category_id: int
    credit_limit: float = 0.0
    is_credit_card: bool = False

class AccountCreate(AccountBase):
    pass

class Account(AccountBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

class AccountWithCategory(Account):
    category: Category

# Expense Schemas
class ExpenseBase(BaseModel):
    date: date
    account_id: int
    balance: float
    amount_payed: float
    amount_due: float
    credit_card_limit: Optional[float] = None
    utilization_before: Optional[float] = None
    utilization_after: Optional[float] = None
    source: str

class ExpenseCreate(ExpenseBase):
    pass

class Expense(ExpenseBase):
    id: int
    created_at: date
    model_config = ConfigDict(from_attributes=True)

class ExpenseWithAccount(Expense):
    account: AccountWithCategory

# Balance Schemas
class BalanceBase(BaseModel):
    month: str
    year: int
    savings_balance: float = 0.0
    checking_balance: float = 0.0

class BalanceCreate(BalanceBase):
    pass

class Balance(BalanceBase):
    id: int
    model_config = ConfigDict(from_attributes=True)

# Analytics Schemas
class MonthlyComparison(BaseModel):
    account_name: str
    current_month: float
    previous_month: float
    difference: float

class SpendingByCategory(BaseModel):
    category_name: str
    total_amount: float
    percentage: float

# Recurring Expense Schemas
class RecurringExpenseBase(BaseModel):
    name: str
    description: Optional[str] = None
    account_id: int
    amount: float
    frequency: str  # daily, weekly, monthly, yearly
    start_date: date
    end_date: Optional[date] = None
    day_of_month: Optional[int] = None  # For monthly (1-31)
    day_of_week: Optional[int] = None  # For weekly (0-6, Monday=0)
    is_active: bool = True
    source: str = "Checking"

class RecurringExpenseCreate(RecurringExpenseBase):
    pass

class RecurringExpenseUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    account_id: Optional[int] = None
    amount: Optional[float] = None
    frequency: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    day_of_month: Optional[int] = None
    day_of_week: Optional[int] = None
    is_active: Optional[bool] = None
    source: Optional[str] = None

class RecurringExpense(RecurringExpenseBase):
    id: int
    last_generated: Optional[date] = None
    created_at: date
    model_config = ConfigDict(from_attributes=True)

class RecurringExpenseWithAccount(RecurringExpense):
    account: Account
