import { useState, useEffect } from 'react';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import BalancePanel from '../components/BalancePanel';
import MonthlyComparison from '../components/MonthlyComparison';
import CreditLimitManager from '../components/CreditLimitManager';
import AccountCategoryManager from '../components/AccountCategoryManager';
import UnpaidAccounts from '../components/UnpaidAccounts';
import { expenseApi, accountApi, categoryApi, balanceApi } from '../api/client';
import { Account, Category, Balance, ExpenseWithAccount } from '../types/index';
import { createLogger } from '../utils/logger';

const logger = createLogger('Dashboard');

interface Props {
  currentDate: Date;
  monthNames: string[];
}

const Dashboard = ({ currentDate, monthNames }: Props) => {
  const [expenses, setExpenses] = useState<ExpenseWithAccount[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentDate]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load expenses for current month
      const expensesRes = await expenseApi.getAll({
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
      });
      setExpenses(expensesRes.data);

      // Load accounts
      const accountsRes = await accountApi.getAll();
      setAccounts(accountsRes.data);

      // Load categories
      const categoriesRes = await categoryApi.getAll();
      setCategories(categoriesRes.data);

      // Load balance for current month
      try {
        const balanceRes = await balanceApi.getByMonth(
          monthNames[currentDate.getMonth()],
          currentDate.getFullYear()
        );
        setBalance(balanceRes.data);
      } catch (error) {
        // If no balance exists, create a default one
        const newBalance = {
          month: monthNames[currentDate.getMonth()],
          year: currentDate.getFullYear(),
          savings_balance: 0,
          checking_balance: 0,
        };
        const balanceRes = await balanceApi.createOrUpdate(newBalance);
        setBalance(balanceRes.data);
      }
    } catch (error) {
      logger.error('Failed to load dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExpenseAdded = () => {
    loadData();
  };

  const handleExpenseDeleted = () => {
    loadData();
  };

  const handleBalanceUpdate = async (savings: number, checking: number) => {
    try {
      const updatedBalance = {
        month: monthNames[currentDate.getMonth()],
        year: currentDate.getFullYear(),
        savings_balance: savings,
        checking_balance: checking,
      };
      logger.info('Updating balance', { month: updatedBalance.month, year: updatedBalance.year });
      const res = await balanceApi.createOrUpdate(updatedBalance);
      logger.debug('Balance update response', res.data);
      setBalance(res.data);
    } catch (error) {
      logger.error('Failed to update balance', error);
      alert('Failed to update balance. Check console for details.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Left Panel - Form */}
      <div className="lg:col-span-1 space-y-6">
        <ExpenseForm
          accounts={accounts}
          categories={categories}
          balance={balance}
          onExpenseAdded={handleExpenseAdded}
          onBalanceUpdate={handleBalanceUpdate}
          currentMonth={monthNames[currentDate.getMonth()]}
          currentYear={currentDate.getFullYear()}
        />
        <BalancePanel balance={balance} />
      </div>

      {/* Middle Panel - Expense List & Comparison */}
      <div className="lg:col-span-2 space-y-6">
        <ExpenseList
          expenses={expenses}
          onExpenseDeleted={handleExpenseDeleted}
        />
        <MonthlyComparison
          currentMonth={currentDate.getMonth() + 1}
          currentYear={currentDate.getFullYear()}
        />
      </div>

      {/* Right Panel - Management Tools */}
      <div className="lg:col-span-1 space-y-6">
        <UnpaidAccounts
          accounts={accounts}
          expenses={expenses}
        />
        <AccountCategoryManager
          accounts={accounts}
          categories={categories}
          onUpdate={loadData}
        />
        <CreditLimitManager
          accounts={accounts}
          categories={categories}
          onUpdate={loadData}
        />
      </div>
    </div>
  );
};

export default Dashboard;
