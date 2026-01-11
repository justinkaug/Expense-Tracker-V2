import { Account, ExpenseWithAccount } from '../types/index';

interface Props {
  accounts: Account[];
  expenses: ExpenseWithAccount[];
}

const UnpaidAccounts = ({ accounts, expenses }: Props) => {
  // Get unique account IDs that have expenses this month
  const paidAccountIds = new Set(expenses.map(exp => exp.account_id));

  // Filter accounts that haven't been paid this month
  const unpaidAccounts = accounts.filter(acc => !paidAccountIds.has(acc.id));

  if (unpaidAccounts.length === 0) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-white rounded-xl shadow-lg p-6 border border-green-200">
        <h2 className="text-lg font-bold mb-3 text-gray-800 flex items-center gap-2">
          <span className="text-green-500">✓</span>
          Unpaid Accounts
        </h2>
        <p className="text-sm text-green-600 font-medium">
          All accounts have been paid this month!
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-orange-50 to-white rounded-xl shadow-lg p-6 border border-orange-200">
      <h2 className="text-lg font-bold mb-3 text-gray-800 flex items-center gap-2">
        <span className="text-orange-500">⚠</span>
        Unpaid Accounts
      </h2>
      <p className="text-xs text-gray-600 mb-3">
        Accounts not yet entered for this month
      </p>
      <div className="space-y-2">
        {unpaidAccounts.map((account) => (
          <div
            key={account.id}
            className="bg-white px-3 py-2 rounded-lg border border-orange-200 hover:border-orange-300 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-800">
                {account.name}
              </span>
              {account.is_credit_card && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                  Credit Card
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-orange-200">
        <p className="text-xs text-gray-600 font-semibold">
          {unpaidAccounts.length} account{unpaidAccounts.length !== 1 ? 's' : ''} remaining
        </p>
      </div>
    </div>
  );
};

export default UnpaidAccounts;
