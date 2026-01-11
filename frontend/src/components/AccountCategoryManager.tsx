import React, { useState } from 'react';
import { Account, Category } from '../types/index';
import { accountApi, categoryApi } from '../api/client';
import { createLogger } from '../utils/logger';

const logger = createLogger('AccountCategoryManager');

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
  const [showDeleteCategoryForm, setShowDeleteCategoryForm] = useState(false);
  const [showDeleteAccountForm, setShowDeleteAccountForm] = useState(false);
  const [showChangeCategoryForm, setShowChangeCategoryForm] = useState(false);
  
  // Category form
  const [newCategoryName, setNewCategoryName] = useState('');
  
  // Account form
  const [newAccountName, setNewAccountName] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [isCreditCard, setIsCreditCard] = useState(false);
  const [creditLimit, setCreditLimit] = useState('');
  
  // Delete forms
  const [categoryToDelete, setCategoryToDelete] = useState('');
  const [accountToDelete, setAccountToDelete] = useState('');
  
  // Change category form
  const [accountToChangeCategory, setAccountToChangeCategory] = useState('');
  const [newCategoryForAccount, setNewCategoryForAccount] = useState('');
  
  // Expanded categories for dropdown
  const [expandedCategories, setExpandedCategories] = useState<Set<number>>(new Set());

  const toggleCategory = (categoryId: number) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      alert('Please enter a category name');
      return;
    }

    try {
      await categoryApi.create({ name: newCategoryName.trim() });
      logger.info('Category added successfully', { name: newCategoryName.trim() });
      alert('Category added successfully!');
      setNewCategoryName('');
      setShowCategoryForm(false);
      onUpdate();
    } catch (error: any) {
      logger.error('Failed to add category', error);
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
      logger.info('Account added successfully', { name: newAccountName.trim(), category_id: selectedCategoryId });
      alert('Account added successfully!');
      setNewAccountName('');
      setSelectedCategoryId('');
      setIsCreditCard(false);
      setCreditLimit('');
      setShowAccountForm(false);
      onUpdate();
    } catch (error: any) {
      logger.error('Failed to add account', error);
      alert(error.response?.data?.detail || 'Failed to add account');
    }
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) {
      alert('Please select a category to delete');
      return;
    }

    const category = categories.find((cat) => cat.id === parseInt(categoryToDelete));
    if (!category) return;

    const categoryAccountCount = accounts.filter(
      (acc) => acc.category_id === category.id
    ).length;

    if (categoryAccountCount > 0) {
      alert(`Cannot delete category "${category.name}" - it has ${categoryAccountCount} account(s). Please move or delete the accounts first.`);
      return;
    }

    if (!confirm(`Are you sure you want to delete the category "${category.name}"?`)) {
      return;
    }

    try {
      await categoryApi.delete(category.id);
      logger.info('Category deleted successfully', { id: category.id, name: category.name });
      alert('Category deleted successfully!');
      setCategoryToDelete('');
      setShowDeleteCategoryForm(false);
      onUpdate();
    } catch (error: any) {
      logger.error('Failed to delete category', error);
      alert(error.response?.data?.detail || 'Failed to delete category');
    }
  };

  const handleDeleteAccount = async () => {
    if (!accountToDelete) {
      alert('Please select an account to delete');
      return;
    }

    const account = accounts.find((acc) => acc.id === parseInt(accountToDelete));
    if (!account) return;

    if (!confirm(`Are you sure you want to delete the account "${account.name}"? Historical expenses will remain but the account won't appear in future dropdowns.`)) {
      return;
    }

    try {
      await accountApi.delete(account.id);
      logger.info('Account deleted successfully', { id: account.id, name: account.name });
      alert('Account deleted successfully!');
      setAccountToDelete('');
      setShowDeleteAccountForm(false);
      onUpdate();
    } catch (error: any) {
      logger.error('Failed to delete account', error);
      alert(error.response?.data?.detail || 'Failed to delete account');
    }
  };

  const handleChangeCategory = async () => {
    if (!accountToChangeCategory || !newCategoryForAccount) {
      alert('Please select both an account and a new category');
      return;
    }

    const account = accounts.find((acc) => acc.id === parseInt(accountToChangeCategory));
    const newCategory = categories.find((cat) => cat.id === parseInt(newCategoryForAccount));
    
    if (!account || !newCategory) return;

    if (!confirm(`Move "${account.name}" to category "${newCategory.name}"?`)) {
      return;
    }

    try {
      await accountApi.updateCategory(account.id, newCategory.id);
      logger.info('Account category changed successfully', { 
        accountId: account.id, 
        accountName: account.name, 
        newCategoryId: newCategory.id,
        newCategoryName: newCategory.name 
      });
      alert('Account category changed successfully!');
      setAccountToChangeCategory('');
      setNewCategoryForAccount('');
      setShowChangeCategoryForm(false);
      onUpdate();
    } catch (error: any) {
      logger.error('Failed to change account category', error);
      alert(error.response?.data?.detail || 'Failed to change account category');
    }
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 rounded-2xl shadow-2xl p-6 border-2 border-purple-200/50">
      <div className="flex items-center space-x-2 mb-4">
        <div className="p-1.5 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg shadow-lg">
          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
          </svg>
        </div>
        <h2 className="text-sm font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
          Manage Categories & Accounts
        </h2>
      </div>
      
      <div className="space-y-2">
        {/* Category Operations */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              setShowCategoryForm(!showCategoryForm);
              setShowAccountForm(false);
              setShowDeleteCategoryForm(false);
              setShowDeleteAccountForm(false);
            }}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-1.5 px-3 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm flex items-center justify-center space-x-1"
          >
            <span className="text-base">{showCategoryForm ? '−' : '+'}</span>
            <span>Category</span>
          </button>
          <button
            onClick={() => {
              setShowDeleteCategoryForm(!showDeleteCategoryForm);
              setShowCategoryForm(false);
              setShowAccountForm(false);
              setShowDeleteAccountForm(false);
            }}
            className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 text-white py-1.5 px-3 rounded-lg hover:from-red-600 hover:to-rose-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm flex items-center justify-center space-x-1"
          >
            <span className="text-base">{showDeleteCategoryForm ? '−' : '×'}</span>
            <span>Category</span>
          </button>
        </div>

        {showCategoryForm && (
          <div className="mt-2 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-inner border border-blue-200/50 space-y-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Category Name:
              </label>
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                className="w-full px-3 py-2 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
                placeholder="e.g., Subscriptions"
              />
            </div>
            <button
              onClick={handleAddCategory}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-2 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm"
            >
              ✓ Create Category
            </button>
          </div>
        )}

        {showDeleteCategoryForm && (
          <div className="mt-2 p-4 bg-gradient-to-br from-red-50 to-rose-50 rounded-xl shadow-inner border border-red-200/50 space-y-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Select Category to Delete:
              </label>
              <select
                value={categoryToDelete}
                onChange={(e) => setCategoryToDelete(e.target.value)}
                className="w-full px-3 py-2 border-2 border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition bg-white text-sm"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => {
                  const accountCount = accounts.filter((acc) => acc.category_id === cat.id).length;
                  return (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({accountCount} {accountCount === 1 ? 'account' : 'accounts'})
                    </option>
                  );
                })}
              </select>
            </div>
            <button
              onClick={handleDeleteCategory}
              className="w-full bg-gradient-to-r from-red-600 to-rose-700 text-white py-2 rounded-lg hover:from-red-700 hover:to-rose-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm"
            >
              🗑️ Delete Category
            </button>
          </div>
        )}

        {/* Account Operations */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              setShowAccountForm(!showAccountForm);
              setShowCategoryForm(false);
              setShowDeleteCategoryForm(false);
              setShowDeleteAccountForm(false);
              setShowChangeCategoryForm(false);
            }}
            className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-1.5 px-3 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm flex items-center justify-center space-x-1"
          >
            <span className="text-base">{showAccountForm ? '−' : '+'}</span>
            <span>Account</span>
          </button>
          <button
            onClick={() => {
              setShowDeleteAccountForm(!showDeleteAccountForm);
              setShowCategoryForm(false);
              setShowAccountForm(false);
              setShowDeleteCategoryForm(false);
              setShowChangeCategoryForm(false);
            }}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 text-white py-1.5 px-3 rounded-lg hover:from-orange-600 hover:to-red-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm flex items-center justify-center space-x-1"
          >
            <span className="text-base">{showDeleteAccountForm ? '−' : '×'}</span>
            <span>Account</span>
          </button>
        </div>

        {/* Change Account Category Button */}
        <button
          onClick={() => {
            setShowChangeCategoryForm(!showChangeCategoryForm);
            setShowCategoryForm(false);
            setShowAccountForm(false);
            setShowDeleteCategoryForm(false);
            setShowDeleteAccountForm(false);
          }}
          className="w-full bg-gradient-to-r from-teal-500 to-cyan-600 text-white py-1.5 px-3 rounded-lg hover:from-teal-600 hover:to-cyan-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm flex items-center justify-center space-x-1"
        >
          <span className="text-base">↔</span>
          <span>{showChangeCategoryForm ? 'Hide' : 'Change Account Category'}</span>
        </button>

        {showAccountForm && (
          <div className="mt-2 p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-inner border border-indigo-200/50 space-y-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Account Name:
              </label>
              <input
                type="text"
                value={newAccountName}
                onChange={(e) => setNewAccountName(e.target.value)}
                className="w-full px-3 py-2 border-2 border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm"
                placeholder="e.g., Chase Visa"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Category:
              </label>
              <select
                value={selectedCategoryId}
                onChange={(e) => setSelectedCategoryId(e.target.value)}
                className="w-full px-3 py-2 border-2 border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white text-sm"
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
              <label className="flex items-center space-x-2 p-2 bg-white rounded-lg border-2 border-indigo-200 cursor-pointer hover:bg-indigo-50 transition">
                <input
                  type="checkbox"
                  checked={isCreditCard}
                  onChange={(e) => setIsCreditCard(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                />
                <span className="text-xs font-semibold text-gray-700">
                  💳 This is a Credit Card
                </span>
              </label>
            </div>

            {isCreditCard && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Credit Limit:
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={creditLimit}
                  onChange={(e) => setCreditLimit(e.target.value)}
                  className="w-full px-3 py-2 border-2 border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-sm"
                  placeholder="0.00"
                />
              </div>
            )}

            <button
              onClick={handleAddAccount}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-2 rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm"
            >
              ✓ Create Account
            </button>
          </div>
        )}

        {showDeleteAccountForm && (
          <div className="mt-2 p-4 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl shadow-inner border border-orange-200/50 space-y-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Select Account to Delete:
              </label>
              <select
                value={accountToDelete}
                onChange={(e) => setAccountToDelete(e.target.value)}
                className="w-full px-3 py-2 border-2 border-orange-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition bg-white text-sm"
              >
                <option value="">Select Account</option>
                {accounts.map((acc) => {
                  const category = categories.find((cat) => cat.id === acc.category_id);
                  return (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} ({category?.name || 'Unknown'})
                    </option>
                  );
                })}
              </select>
            </div>
            <button
              onClick={handleDeleteAccount}
              className="w-full bg-gradient-to-r from-red-600 to-rose-700 text-white py-2 rounded-lg hover:from-red-700 hover:to-rose-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm"
            >
              🗑️ Delete Account
            </button>
          </div>
        )}

        {showChangeCategoryForm && (
          <div className="mt-2 p-4 bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl shadow-inner border border-teal-200/50 space-y-2">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Select Account:
              </label>
              <select
                value={accountToChangeCategory}
                onChange={(e) => setAccountToChangeCategory(e.target.value)}
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition bg-white text-sm"
              >
                <option value="">Select Account</option>
                {accounts.map((acc) => {
                  const category = categories.find((cat) => cat.id === acc.category_id);
                  return (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (Current: {category?.name || 'Unknown'})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                New Category:
              </label>
              <select
                value={newCategoryForAccount}
                onChange={(e) => setNewCategoryForAccount(e.target.value)}
                className="w-full px-3 py-2 border-2 border-teal-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition bg-white text-sm"
              >
                <option value="">Select New Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={handleChangeCategory}
              className="w-full bg-gradient-to-r from-teal-600 to-cyan-700 text-white py-2 rounded-lg hover:from-teal-700 hover:to-cyan-800 transition-all duration-200 font-medium shadow-md hover:shadow-lg text-sm"
            >
              ↔ Change Category
            </button>
          </div>
        )}

        {/* Categories with nested Accounts */}
        <div className="pt-4 border-t-2 border-purple-200/50 mt-4">
          <div className="flex items-center space-x-2 mb-3">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
            <h3 className="text-lg font-bold text-gray-800">
              Categories ({categories.length})
            </h3>
          </div>
          <div className="space-y-2">
            {categories.length === 0 ? (
              <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                <p className="text-sm text-gray-500 italic text-center">No categories yet</p>
              </div>
            ) : (
              categories.map((category) => {
                const categoryAccounts = accounts.filter(
                  (acc) => acc.category_id === category.id
                );
                const isExpanded = expandedCategories.has(category.id);
                
                return (
                  <div key={category.id} className="border-2 border-indigo-200 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-200">
                    {/* Category Header */}
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="w-full flex items-center justify-between p-3.5 bg-gradient-to-r from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 transition-all duration-200"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="text-lg font-bold text-indigo-700 transition-transform duration-200" style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)' }}>
                          ▶
                        </span>
                        <span className="text-sm font-bold text-gray-800">
                          {category.name}
                        </span>
                        <span className="px-2.5 py-1 bg-indigo-500 text-white text-xs rounded-full font-semibold">
                          {categoryAccounts.length}
                        </span>
                      </div>
                    </button>
                    
                    {/* Accounts under this category */}
                    {isExpanded && (
                      <div className="bg-white p-3 space-y-2">
                        {categoryAccounts.length === 0 ? (
                          <div className="p-3 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                            <p className="text-sm text-gray-400 italic text-center">No accounts in this category</p>
                          </div>
                        ) : (
                          categoryAccounts.map((account) => (
                            <div
                              key={account.id}
                              className="flex items-center justify-between p-3 pl-8 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-lg hover:from-gray-100 hover:to-indigo-100 transition-all duration-150 border border-gray-200 shadow-sm"
                            >
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                <span className="text-sm font-semibold text-gray-700">
                                  {account.name}
                                </span>
                                {account.is_credit_card && (
                                  <span className="px-2 py-0.5 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs rounded-full font-semibold shadow-sm">
                                    💳 Credit Card
                                  </span>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountCategoryManager;
