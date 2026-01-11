import React, { useState, useEffect } from 'react';
import { Account, Category, Balance } from '../types/index';
import { expenseApi, accountApi, categoryApi } from '../api/client';

interface ExpenseFormProps {
  accounts: Account[];
  categories: Category[];
  balance: Balance | null;
  onExpenseAdded: () => void;
  onBalanceUpdate: (savings: number, checking: number) => void;
  currentMonth: string;
  currentYear: number;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  accounts,
  categories,
  balance,
  onExpenseAdded,
  onBalanceUpdate,
  currentMonth,
  currentYear,
}) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    categoryId: '',
    accountId: '',
    balance: '',
    amountPayed: '',
    source: 'Checking',
  });

  const [savingsBalance, setSavingsBalance] = useState('0');
  const [checkingBalance, setCheckingBalance] = useState('0');
  const [filteredAccounts, setFilteredAccounts] = useState<Account[]>([]);

  useEffect(() => {
    if (balance) {
      setSavingsBalance(balance.savings_balance.toString());
      setCheckingBalance(balance.checking_balance.toString());
    }
  }, [balance]);

  useEffect(() => {
    if (formData.categoryId) {
      const filtered = accounts.filter(
        (acc) => acc.category_id === parseInt(formData.categoryId)
      );
      setFilteredAccounts(filtered);
      if (filtered.length > 0) {
        setFormData((prev) => ({ ...prev, accountId: filtered[0].id.toString() }));
      }
    } else {
      setFilteredAccounts([]);
    }
  }, [formData.categoryId, accounts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const balanceNum = parseFloat(formData.balance);
      const amountPayedNum = parseFloat(formData.amountPayed);
      const amountDue = balanceNum - amountPayedNum;

      const account = accounts.find((acc) => acc.id === parseInt(formData.accountId));
      let creditLimit = null;
      let utilizationBefore = null;
      let utilizationAfter = null;

      if (account?.is_credit_card && account.credit_limit > 0) {
        creditLimit = account.credit_limit;
        utilizationBefore = (balanceNum / creditLimit) * 100;
        utilizationAfter = (amountDue / creditLimit) * 100;
      }

      const expenseData = {
        date: formData.date,
        account_id: parseInt(formData.accountId),
        balance: balanceNum,
        amount_payed: amountPayedNum,
        amount_due: amountDue,
        credit_card_limit: creditLimit,
        utilization_before: utilizationBefore,
        utilization_after: utilizationAfter,
        source: formData.source,
      };

      await expenseApi.create(expenseData);

      // Update balance if paid from Savings or Checking
      if (formData.source === 'Savings' || formData.source === 'Checking') {
        const currentBalance =
          formData.source === 'Savings'
            ? parseFloat(savingsBalance)
            : parseFloat(checkingBalance);
        const newBalance = currentBalance - amountPayedNum;

        if (formData.source === 'Savings') {
          setSavingsBalance(newBalance.toString());
          onBalanceUpdate(newBalance, parseFloat(checkingBalance));
        } else {
          setCheckingBalance(newBalance.toString());
          onBalanceUpdate(parseFloat(savingsBalance), newBalance);
        }
      }

      onExpenseAdded();

      // Reset form
      setFormData({
        date: new Date().toISOString().split('T')[0],
        categoryId: '',
        accountId: '',
        balance: '',
        amountPayed: '',
        source: 'Checking',
      });
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Failed to add expense');
    }
  };

  const handleUpdateBalances = () => {
    const savings = parseFloat(savingsBalance);
    const checking = parseFloat(checkingBalance);

    if (isNaN(savings) || isNaN(checking)) {
      alert('Please enter valid balance amounts');
      return;
    }

    onBalanceUpdate(savings, checking);
    alert('Balances updated successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Balance Update Section */}
      <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl shadow-lg p-6 border border-blue-100">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Update Account Balances</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Savings Balance:
            </label>
            <input
              type="number"
              step="0.01"
              value={savingsBalance}
              onChange={(e) => setSavingsBalance(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Checking Balance:
            </label>
            <input
              type="number"
              step="0.01"
              value={checkingBalance}
              onChange={(e) => setCheckingBalance(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={handleUpdateBalances}
            className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 hover:shadow-md transition-all duration-200 font-semibold"
          >
            Update Balances
          </button>
        </div>
      </div>

      {/* Add Expense Form */}
      <div className="bg-gradient-to-br from-green-50 to-white rounded-xl shadow-lg p-6 border border-green-100">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Add Expense</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date:</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category:</label>
            <select
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account:</label>
            <select
              value={formData.accountId}
              onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={!formData.categoryId}
            >
              <option value="">Select Account</option>
              {filteredAccounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Balance:</label>
            <input
              type="number"
              step="0.01"
              value={formData.balance}
              onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount Payed:
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.amountPayed}
              onChange={(e) => setFormData({ ...formData, amountPayed: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Source:</label>
            <select
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="Checking">Checking</option>
              <option value="Savings">Savings</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 hover:shadow-md transition-all duration-200 font-semibold"
          >
            Add Expense
          </button>
        </form>
      </div>
    </div>
  );
};

export default ExpenseForm;
