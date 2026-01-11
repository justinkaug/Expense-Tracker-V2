import React, { useState } from 'react';
import { Account, Category } from '../types/index';
import { accountApi, categoryApi } from '../api/client';

interface AccountCategoryManagerProps {
  accounts: Account[];
  categories: Category[];
  onUpdate: () => void;
}

const AccountCategoryManager: React.FC<AccountCategoryManagerProps> = ({
  accounts,
  categories,
  onUpdate,
}) => {
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showAccountForm, setShowAccountForm] = useState(false);
  
  // Category form
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // Account form
  const [newAccountName, setNewAccountName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [isCreditCard, setIsCreditCard] = useState(false);
  const [creditLimit, setCreditLimit] = useState('');

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      alert('Please enter a category name');
      return;
    }

    try {
      await categoryApi.create({ name: newCategoryName.trim() });
      alert('Category added successfully!');
      setNewCategoryName('');
      setShowCategoryForm(false);
      onUpdate();
    } catch (error: any) {
      console.error('Error adding category:', error);
      alert(error.response?.data?.detail || 'Failed to add category');
    }
  };

  const handleAddAccount = async () => {
    if (!newAccountName.trim() || !selectedCategoryId) {
      alert('Please enter an account name and select a category');
      return;
    }

    const limitNum = isCreditCard ? parseFloat(creditLimit) : 0;
    if (isCreditCard && (isNaN(limitNum) || limitNum < 0)) {
      alert('Please enter a valid credit limit');
      return;
    }

    try {
      await accountApi.create({
        name: newAccountName.trim(),
        category_id: parseInt(selectedCategoryId),
        credit_limit: limitNum,
        is_credit_card: isCreditCard,
      });
      alert('Account added successfully!');
      setNewAccountName('');
      setSelectedCategoryId('');
      setIsCreditCard(false);
      setCreditLimit('');
      setShowAccountForm(false);
      onUpdate();
    } catch (error: any) {
      console.error('Error adding account:', error);
      alert(error.response?.data?.detail || 'Failed to add account');
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-white rounded-xl shadow-lg p-6 border border-indigo-100">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Manage Categories & Accounts</h2>
      
      <div className="space-y-4">
        {/* Add Category Button */}
        <div>
          <button
            onClick={() => {
              setShowCategoryForm(!showCategoryForm);
              setShowAccountForm(false);
            }}
            className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition font-semibold"
          >
            {showCategoryForm ? '− Hide' : '+ Add New Category'}
          </button>

          {showCategoryForm && (
            <div className="mt-3 p-4 bg-blue-50 rounded-md space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category Name:
                </label>
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Subscriptions"
                />
              </div>
              <button
                onClick={handleAddCategory}
                className="w-full bg-green-500 text-white py-2 rounded-md hover:bg-green-600 transition font-semibold"
              >
                Create Category
              </button>
            </div>
          )}
        </div>

        {/* Add Account Button */}
        <div>
          <button
            onClick={() => {
              setShowAccountForm(!showAccountForm);
              setShowCategoryForm(false);
            }}
            className="w-full bg-blue-500 text-white py-2 rounded-md hover:bg-blue-600 transition font-semibold"
          >
            {showAccountForm ? '− Hide' : '+ Add New Account'}
          </button>

          {showAccountForm && (
            <div className="mt-3 p-4 bg-blue-50 rounded-md space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Name:
                </label>
                <input
                  type="text"
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Chase Visa"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category:
                </label>
                <select
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={isCreditCard}
                    onChange={(e) => setIsCreditCard(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    This is a Credit Card
                  </span>
                </label>
              </div>

              {isCreditCard && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Credit Limit:
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={creditLimit}
                    onChange={(e) => setCreditLimit(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>
              )}

              <button
                onClick={handleAddAccount}
                className="w-full bg-green-500 text-white py-2 rounded-md hover:bg-green-600 transition font-semibold"
              >
                Create Account
              </button>
            </div>
          )}
        </div>

        {/* Current Stats */}
        <div className="pt-3 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">{categories.length}</span> Categories
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-semibold">{accounts.length}</span> Accounts
          </p>
        </div>
      </div>
    </div>
  );
};

export default AccountCategoryManager;
