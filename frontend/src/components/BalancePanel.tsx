import React from 'react';
import { Balance } from '../types/index';

interface BalancePanelProps {
  balance: Balance | null;
}

const BalancePanel: React.FC<BalancePanelProps> = ({ balance }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">Current Balances</h2>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">Savings Balance</p>
          <p className="text-2xl font-bold text-blue-600">
            ${balance?.savings_balance.toFixed(2) || '0.00'}
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">Checking Balance</p>
          <p className="text-2xl font-bold text-green-600">
            ${balance?.checking_balance.toFixed(2) || '0.00'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BalancePanel;
