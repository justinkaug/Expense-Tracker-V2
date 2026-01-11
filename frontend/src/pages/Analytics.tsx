import { useState, useEffect } from 'react';
import SpendingByCategory from '../components/SpendingByCategory';
import SpendingByAccount from '../components/SpendingByAccount';
import MonthlyTrend from '../components/MonthlyTrend';
import CreditCardUtilization from '../components/CreditCardUtilization';
import { expenseApi, accountApi } from '../api/client';
import { Account, ExpenseWithAccount } from '../types/index';

interface Props {
  currentDate: Date;
}

const Analytics = ({ currentDate }: Props) => {
  const [expenses, setExpenses] = useState<ExpenseWithAccount[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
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
    } catch (error) {
      console.error('Failed to load analytics data', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-2xl text-gray-600">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Spending Analytics</h1>
        <p className="text-gray-600 mt-2">Visual insights into your spending patterns</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SpendingByCategory expenses={expenses} />
        <SpendingByAccount expenses={expenses} />
        <CreditCardUtilization accounts={accounts} expenses={expenses} />
        <MonthlyTrend currentYear={currentDate.getFullYear()} />
      </div>
    </div>
  );
};

export default Analytics;
