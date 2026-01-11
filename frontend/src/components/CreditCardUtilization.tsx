import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Account, ExpenseWithAccount } from '../types/index';

interface Props {
  accounts: Account[];
  expenses: ExpenseWithAccount[];
}

const CreditCardUtilization = ({ accounts, expenses }: Props) => {
  // Filter only credit card accounts
  const creditCards = accounts.filter(acc => acc.is_credit_card);

  // Calculate utilization for each credit card
  const utilizationData = creditCards.map(card => {
    const cardExpenses = expenses.filter(exp => exp.account_id === card.id);
    // Use the most recent expense's amount_due as the current balance
    const latestExpense = cardExpenses.length > 0 
      ? cardExpenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
      : null;
    const currentBalance = latestExpense ? latestExpense.amount_due : 0;
    const limit = card.credit_limit || 0;
    const utilization = limit > 0 ? (currentBalance / limit) * 100 : 0;

    return {
      name: card.name,
      spent: Number(currentBalance.toFixed(2)),
      available: Number((limit - currentBalance).toFixed(2)),
      limit: limit,
      utilization: Number(utilization.toFixed(1)),
    };
  });

  if (creditCards.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Credit Card Utilization</h2>
        <p className="text-gray-600 text-center py-8">No credit cards found</p>
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
          <p className="font-semibold">{data.name}</p>
          <p className="text-sm text-red-600">Spent: ${data.spent.toFixed(2)}</p>
          <p className="text-sm text-green-600">Available: ${data.available.toFixed(2)}</p>
          <p className="text-sm text-gray-600">Limit: ${data.limit.toFixed(2)}</p>
          <p className="text-sm font-semibold mt-1">Utilization: {data.utilization}%</p>
        </div>
      );
    }
    return null;
  };

  const getBarColor = (utilization: number) => {
    if (utilization >= 80) return '#EF4444'; // red
    if (utilization >= 50) return '#F59E0B'; // orange
    return '#10B981'; // green
  };

  // Calculate total credit card debt
  const totalDebt = utilizationData.reduce((sum, card) => sum + card.spent, 0);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">
        Credit Card Utilization <span className="text-gray-600 text-base font-normal">(Total credit card debt: ${totalDebt.toFixed(2)})</span>
      </h2>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={utilizationData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="spent" fill="#EF4444" name="Spent" />
            <Bar dataKey="available" fill="#10B981" name="Available" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="space-y-2">
          {utilizationData.map((card, index) => (
            <div key={index} className="flex items-center justify-between">
              <span className="text-sm font-medium">{card.name}</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-200 rounded-full h-2.5">
                  <div
                    className="h-2.5 rounded-full transition-all"
                    style={{
                      width: `${Math.min(card.utilization, 100)}%`,
                      backgroundColor: getBarColor(card.utilization),
                    }}
                  />
                </div>
                <span className="text-sm font-semibold w-12 text-right">
                  {card.utilization}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CreditCardUtilization;
