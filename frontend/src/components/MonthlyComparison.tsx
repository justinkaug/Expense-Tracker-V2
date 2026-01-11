import React, { useState, useEffect } from 'react';
import { MonthlyComparison as MonthlyComparisonType } from '../types/index';
import { expenseApi } from '../api/client';
import { createLogger } from '../utils/logger';

const logger = createLogger('MonthlyComparison');

interface MonthlyComparisonProps {
  currentMonth: number;
  currentYear: number;
}

const MonthlyComparison: React.FC<MonthlyComparisonProps> = ({
  currentMonth,
  currentYear,
}) => {
  const [comparisons, setComparisons] = useState<MonthlyComparisonType[]>([]);

  useEffect(() => {
    loadComparisons();
  }, [currentMonth, currentYear]);

  const loadComparisons = async () => {
    try {
      const res = await expenseApi.getMonthlyComparison(currentMonth, currentYear);
      setComparisons(res.data);
      logger.debug('Loaded monthly comparisons', { count: res.data.length });
    } catch (error) {
      logger.error('Failed to load monthly comparison', error);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <h2 className="text-xl font-bold mb-4 text-gray-800">Monthly Comparison</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Account
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Current Month
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Previous Month
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Difference
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {comparisons.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-gray-500">
                  No comparison data available
                </td>
              </tr>
            ) : (
              comparisons.map((comp, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                    {comp.account_name}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm">
                    ${comp.current_month.toFixed(2)}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm">
                    ${comp.previous_month.toFixed(2)}
                  </td>
                  <td
                    className={`px-4 py-4 whitespace-nowrap text-sm font-semibold ${
                      comp.difference > 0
                        ? 'text-danger'
                        : comp.difference < 0
                        ? 'text-success'
                        : 'text-gray-600'
                    }`}
                  >
                    {comp.difference > 0 ? '+' : ''}${comp.difference.toFixed(2)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MonthlyComparison;
