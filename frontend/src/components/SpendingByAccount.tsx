import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { ExpenseWithAccount } from '../types/index';

interface Props {
  expenses: ExpenseWithAccount[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const SpendingByAccount = ({ expenses }: Props) => {
  // Group expenses by account
  const accountTotals = expenses.reduce((acc, expense) => {
    const account = expense.account?.name || 'undefined';
    if (!acc[account]) {
      acc[account] = 0;
    }
    acc[account] += expense.amount_payed;
    return acc;
  }, {} as Record<string, number>);

  // Convert to array format for Recharts
  const data = Object.entries(accountTotals)
    .map(([name, value]) => ({
      name,
      amount: Number(value.toFixed(2)),
    }))
    .sort((a, b) => b.amount - a.amount); // Sort by amount descending

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Spending by Account</h2>
        <p className="text-gray-600 text-center py-8">No expenses for this month</p>
      </div>
    );
  }

  const total = data.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">Spending by Account</h2>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={120} />
            <Tooltip
              formatter={(value: number) => `$${value.toFixed(2)}`}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #ccc' }}
            />
            <Legend />
            <Bar dataKey="amount" fill="#8884d8" name="Spending" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="space-y-2">
          {data.map((item, index) => {
            const percentage = ((item.amount / total) * 100).toFixed(1);
            return (
              <div key={index} className="flex justify-between items-center text-sm">
                <span className="font-medium">{item.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{percentage}%</span>
                  <span className="font-semibold">${item.amount.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200 flex justify-between items-center">
          <span className="font-semibold">Total:</span>
          <span className="text-lg font-bold text-blue-600">${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default SpendingByAccount;
