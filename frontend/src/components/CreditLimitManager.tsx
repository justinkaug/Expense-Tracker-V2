import React, { useState, useEffect } from 'react';
import { Account, Category } from '../types/index';
import { accountApi } from '../api/client';
import { createLogger } from '../utils/logger';

const logger = createLogger('CreditLimitManager');

interface CreditLimitManagerProps {
  accounts: Account[];
  categories: Category[];
  onUpdate: () => void;
}

const CreditLimitManager: React.FC<CreditLimitManagerProps> = ({
  accounts,
  categories,
  onUpdate,
}) => {
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [newCreditLimit, setNewCreditLimit] = useState<string>('');
  const [currentLimit, setCurrentLimit] = useState<number>(0);

  // Filter only credit card accounts
  const creditCardAccounts = accounts.filter((acc) => acc.is_credit_card);

  useEffect(() => {
    if (selectedAccount) {
      const account = accounts.find((acc) => acc.id === parseInt(selectedAccount));
      if (account) {
        setCurrentLimit(account.credit_limit);
        setNewCreditLimit(account.credit_limit.toString());
      }
    }
  }, [selectedAccount, accounts]);

  const handleUpdate = async () => {
    if (!selectedAccount || !newCreditLimit) {
      alert('Please select an account and enter a credit limit');
      return;
    }

    const limitNum = parseFloat(newCreditLimit);
    if (isNaN(limitNum) || limitNum < 0) {
      alert('Please enter a valid credit limit');
      return;
    }

    try {
      await accountApi.updateCreditLimit(parseInt(selectedAccount), limitNum);
      logger.info('Credit limit updated successfully', { accountId: selectedAccount, newLimit: limitNum });
      alert('Credit limit updated successfully!');
      onUpdate();
      setSelectedAccount('');
      setNewCreditLimit('');
      setCurrentLimit(0);
    } catch (error) {
      logger.error('Failed to update credit limit', error);
      alert('Failed to update credit limit');
    }
  };

  return (
    <div className="bg-gradient-to-br from-yellow-50 to-white rounded-xl shadow-lg p-6 border border-yellow-100">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Update Credit Card Limits</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Credit Card:
          </label>
          <select
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Account</option>
            {creditCardAccounts.map((acc) => (
              <option key={acc.id} value={acc.id}>
                {acc.name}
              </option>
            ))}
          </select>
        </div>

        {selectedAccount && (
          <>
            <div className="bg-blue-50 p-3 rounded-md">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Current Limit:</span>{' '}
                <span className="text-lg font-bold text-blue-600">
                  ${currentLimit.toFixed(2)}
                </span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Credit Limit:
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={newCreditLimit}
                onChange={(e) => setNewCreditLimit(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter new limit"
              />
            </div>

            <button
              type="button"
              onClick={handleUpdate}
              className="w-full bg-yellow-500 text-white py-2 rounded-md hover:bg-yellow-600 transition font-semibold"
            >
              Update Credit Limit
            </button>
          </>
        )}

        {creditCardAccounts.length === 0 && (
          <p className="text-gray-500 text-sm text-center py-4">
            No credit card accounts found. Add a credit card account first.
          </p>
        )}
      </div>
    </div>
  );
};

export default CreditLimitManager;
