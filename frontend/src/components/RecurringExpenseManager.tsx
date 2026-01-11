import { useState, useEffect } from 'react';
import { recurringExpenseApi } from '../api/recurringExpenses';
import { Account } from '../types/index';
import { createLogger } from '../utils/logger';

const logger = createLogger('RecurringExpenseManager');

interface RecurringExpense {
  id: number;
  name: string;
  description: string | null;
  account_id: number;
  account: Account;
  amount: number;
  frequency: string;
  start_date: string;
  end_date: string | null;
  day_of_month: number | null;
  day_of_week: number | null;
  is_active: boolean;
  source: string;
  last_generated: string | null;
  created_at: string;
}

interface Props {
  accounts: Account[];
  onUpdate: () => void;
}

const RecurringExpenseManager = ({ accounts, onUpdate }: Props) => {
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [generatingMessage, setGeneratingMessage] = useState('');
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    account_id: 0,
    amount: 0,
    frequency: 'monthly',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    day_of_month: 1,
    day_of_week: 0,
    source: 'Checking',
  });

  const frequencies = ['daily', 'weekly', 'monthly', 'yearly'];
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const sources = ['Checking', 'Savings', 'Other'];

  useEffect(() => {
    loadRecurringExpenses();
  }, []);

  const loadRecurringExpenses = async () => {
    try {
      const res = await recurringExpenseApi.getAll();
      setRecurringExpenses(res.data);
      logger.debug('Loaded recurring expenses', { count: res.data.length });
    } catch (error) {
      logger.error('Failed to load recurring expenses', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData: any = {
        name: formData.name,
        description: formData.description || null,
        account_id: formData.account_id,
        amount: formData.amount,
        frequency: formData.frequency,
        start_date: formData.start_date,
        end_date: formData.end_date || null,
        source: formData.source,
      };

      if (formData.frequency === 'monthly') {
        submitData.day_of_month = formData.day_of_month;
      } else if (formData.frequency === 'weekly') {
        submitData.day_of_week = formData.day_of_week;
      }

      await recurringExpenseApi.create(submitData);
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        account_id: 0,
        amount: 0,
        frequency: 'monthly',
        start_date: new Date().toISOString().split('T')[0],
        end_date: '',
        day_of_month: 1,
        day_of_week: 0,
        source: 'Checking',
      });
      
      setShowForm(false);
      loadRecurringExpenses();
      onUpdate();
      logger.info('Recurring expense created successfully', { description: newRecurringExpense.description });
    } catch (error) {
      logger.error('Failed to create recurring expense', error);
      alert('Failed to create recurring expense');
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await recurringExpenseApi.toggle(id);
      logger.info('Recurring expense toggled', { id });
      loadRecurringExpenses();
    } catch (error) {
      logger.error('Failed to toggle recurring expense', error);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete recurring expense "${name}"?`)) return;
    
    try {
      await recurringExpenseApi.delete(id);
      logger.info('Recurring expense deleted', { id, name });
      loadRecurringExpenses();
      onUpdate();
    } catch (error) {
      logger.error('Failed to delete recurring expense', error);
    }
  };

  const handleGenerateDue = async () => {
    try {
      setGeneratingMessage('Generating...');
      const res = await recurringExpenseApi.generateDue();
      setGeneratingMessage(res.data.message);
      logger.info('Generated expenses from recurring templates', res.data);
      setTimeout(() => setGeneratingMessage(''), 3000);
      onUpdate();
    } catch (error) {
      logger.error('Failed to generate expenses', error);
      setGeneratingMessage('Failed to generate expenses');
      setTimeout(() => setGeneratingMessage(''), 3000);
    }
  };

  const getFrequencyDetails = (recurring: RecurringExpense) => {
    if (recurring.frequency === 'monthly' && recurring.day_of_month) {
      return `Monthly on day ${recurring.day_of_month}`;
    } else if (recurring.frequency === 'weekly' && recurring.day_of_week !== null) {
      return `Weekly on ${daysOfWeek[recurring.day_of_week]}`;
    }
    return recurring.frequency.charAt(0).toUpperCase() + recurring.frequency.slice(1);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Recurring Expenses</h2>
        <div className="flex gap-2">
          <button
            onClick={handleGenerateDue}
            className="px-3 py-1 bg-green-500 text-white text-sm rounded hover:bg-green-600 transition-colors"
            title="Generate expenses that are due today"
          >
            Generate Due
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-3 py-1 bg-blue-500 text-white text-sm rounded hover:bg-blue-600 transition-colors"
          >
            {showForm ? 'Cancel' : '+ New'}
          </button>
        </div>
      </div>

      {generatingMessage && (
        <div className="mb-4 p-3 bg-blue-50 text-blue-700 rounded">
          {generatingMessage}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border rounded"
                placeholder="e.g., Netflix Subscription"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Account *</label>
              <select
                required
                value={formData.account_id}
                onChange={(e) => setFormData({ ...formData, account_id: Number(e.target.value) })}
                className="w-full p-2 border rounded"
              >
                <option value={0}>Select Account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Amount *</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Frequency *</label>
              <select
                value={formData.frequency}
                onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                className="w-full p-2 border rounded"
              >
                {frequencies.map((freq) => (
                  <option key={freq} value={freq}>
                    {freq.charAt(0).toUpperCase() + freq.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            {formData.frequency === 'monthly' && (
              <div>
                <label className="block text-sm font-medium mb-1">Day of Month *</label>
                <input
                  type="number"
                  min="1"
                  max="31"
                  required
                  value={formData.day_of_month}
                  onChange={(e) => setFormData({ ...formData, day_of_month: Number(e.target.value) })}
                  className="w-full p-2 border rounded"
                />
              </div>
            )}

            {formData.frequency === 'weekly' && (
              <div>
                <label className="block text-sm font-medium mb-1">Day of Week *</label>
                <select
                  value={formData.day_of_week}
                  onChange={(e) => setFormData({ ...formData, day_of_week: Number(e.target.value) })}
                  className="w-full p-2 border rounded"
                >
                  {daysOfWeek.map((day, index) => (
                    <option key={day} value={index}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Start Date *</label>
              <input
                type="date"
                required
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">End Date (Optional)</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full p-2 border rounded"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Source *</label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full p-2 border rounded"
              >
                {sources.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2 border rounded"
                rows={2}
                placeholder="Optional notes about this recurring expense"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400 transition-colors"
          >
            {loading ? 'Creating...' : 'Create Recurring Expense'}
          </button>
        </form>
      )}

      <div className="space-y-3">
        {recurringExpenses.length === 0 ? (
          <p className="text-gray-500 text-center py-4">No recurring expenses yet</p>
        ) : (
          recurringExpenses.map((recurring) => (
            <div
              key={recurring.id}
              className={`p-4 border rounded-lg ${
                recurring.is_active ? 'bg-white' : 'bg-gray-50 opacity-60'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{recurring.name}</h3>
                    <span
                      className={`px-2 py-0.5 text-xs rounded ${
                        recurring.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {recurring.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {recurring.description && (
                    <p className="text-sm text-gray-600 mt-1">{recurring.description}</p>
                  )}
                  <div className="mt-2 text-sm text-gray-700">
                    <div className="flex flex-wrap gap-4">
                      <span>
                        <strong>Amount:</strong> ${recurring.amount.toFixed(2)}
                      </span>
                      <span>
                        <strong>Account:</strong> {recurring.account.name}
                      </span>
                      <span>
                        <strong>Frequency:</strong> {getFrequencyDetails(recurring)}
                      </span>
                      <span>
                        <strong>Source:</strong> {recurring.source}
                      </span>
                    </div>
                    {recurring.last_generated && (
                      <div className="mt-1 text-xs text-gray-500">
                        Last generated: {new Date(recurring.last_generated).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => handleToggle(recurring.id)}
                    className="px-3 py-1 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors"
                    title={recurring.is_active ? 'Deactivate' : 'Activate'}
                  >
                    {recurring.is_active ? 'Pause' : 'Resume'}
                  </button>
                  <button
                    onClick={() => handleDelete(recurring.id, recurring.name)}
                    className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                    title="Delete"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecurringExpenseManager;
