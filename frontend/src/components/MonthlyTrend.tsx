import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { expenseApi } from '../api/client';
import { createLogger } from '../utils/logger';

const logger = createLogger('MonthlyTrend');

interface Props {
  currentYear: number;
}

interface MonthlyData {
  month: string;
  amount: number;
}

const MonthlyTrend = ({ currentYear }: Props) => {
  const [data, setData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  useEffect(() => {
    loadMonthlyData();
  }, [currentYear]);

  const loadMonthlyData = async () => {
    setLoading(true);
    try {
      // Load expenses for each month of the year
      const monthlyTotals: MonthlyData[] = [];
      
      for (let month = 1; month <= 12; month++) {
        try {
          const res = await expenseApi.getAll({ month, year: currentYear });
          const total = res.data.reduce((sum, expense) => sum + expense.amount_payed, 0);
          monthlyTotals.push({
            month: monthNames[month - 1],
            amount: Number(total.toFixed(2)),
          });
        } catch (error) {
          // If no data for month, add zero
          monthlyTotals.push({
            month: monthNames[month - 1],
            amount: 0,
          });
        }
      }
      
      setData(monthlyTotals);
      logger.debug('Loaded monthly trend data', { year: currentYear, months: monthlyTotals.length });
    } catch (error) {
      logger.error('Failed to load monthly trend', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-4">Monthly Spending Trend</h2>
        <p className="text-gray-600 text-center py-8">Loading...</p>
      </div>
    );
  }

  const totalYearly = data.reduce((sum, item) => sum + item.amount, 0);
  const averageMonthly = totalYearly / 12;

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-xl font-bold mb-4">Monthly Spending Trend ({currentYear})</h2>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip 
              formatter={(value: number) => `$${value.toFixed(2)}`}
              contentStyle={{ backgroundColor: 'white', border: '1px solid #ccc' }}
            />
            <Legend />
            <Bar dataKey="amount" fill="#8884d8" name="Spending" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 gap-4">
        <div>
          <span className="text-sm text-gray-600">Total Yearly:</span>
          <p className="text-lg font-bold text-blue-600">${totalYearly.toFixed(2)}</p>
        </div>
        <div>
          <span className="text-sm text-gray-600">Average Monthly:</span>
          <p className="text-lg font-bold text-green-600">${averageMonthly.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
};

export default MonthlyTrend;
