export interface Category {
  id: number;
  name: string;
}

export interface Account {
  id: number;
  name: string;
  category_id: number;
  credit_limit: number;
  is_credit_card: boolean;
}

export interface AccountWithCategory extends Account {
  category: Category;
}

export interface Expense {
  id: number;
  date: string;
  account_id: number;
  balance: number;
  amount_payed: number;
  amount_due: number;
  credit_card_limit: number | null;
  utilization_before: number | null;
  utilization_after: number | null;
  source: string;
  created_at: string;
}

export interface ExpenseWithAccount extends Expense {
  account: AccountWithCategory;
}

export interface Balance {
  id: number;
  month: string;
  year: number;
  savings_balance: number;
  checking_balance: number;
}

export interface MonthlyComparison {
  account_name: string;
  current_month: number;
  previous_month: number;
  difference: number;
}

export interface ExpenseCreate {
  date: string;
  account_id: number;
  balance: number;
  amount_payed: number;
  amount_due: number;
  credit_card_limit?: number | null;
  utilization_before?: number | null;
  utilization_after?: number | null;
  source: string;
}
