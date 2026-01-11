import { useState, useEffect } from 'react';
import RecurringExpenseManager from '../components/RecurringExpenseManager';
import { accountApi } from '../api/client';
import { Account } from '../types/index';

const RecurringExpenses = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    setLoading(true);
    try {
      const accountsRes = await accountApi.getAll();
      setAccounts(accountsRes.data);
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      setLoading(false);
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
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Recurring Expenses</h1>
        <p className="text-gray-600 mt-2">
          Set up and manage recurring expenses that automatically generate on schedule
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <RecurringExpenseManager accounts={accounts} onUpdate={loadAccounts} />
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">How it works:</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li><strong>Daily:</strong> Generates an expense every day</li>
            <li><strong>Weekly:</strong> Generates on the specified day of the week</li>
            <li><strong>Monthly:</strong> Generates on the specified day of the month (1-31)</li>
            <li><strong>Yearly:</strong> Generates once a year on the start date</li>
            <li>Click "Generate Due" to manually create expenses that are due today</li>
            <li>Use "Pause" to temporarily stop automatic generation without deleting</li>
            <li>Set an optional end date to automatically stop after a certain date</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default RecurringExpenses;
