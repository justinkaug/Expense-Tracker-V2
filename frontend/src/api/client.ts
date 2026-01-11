import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Expense endpoints
export const expenseApi = {
  getAll: (params?: { month?: number; year?: number; account_id?: number }) =>
    api.get('/expenses/', { params }),
  getById: (id: number) => api.get(`/expenses/${id}`),
  create: (data: any) => api.post('/expenses/', data),
  update: (id: number, data: any) => api.put(`/expenses/${id}`, data),
  delete: (id: number) => api.delete(`/expenses/${id}`),
  getMonthlyComparison: (month: number, year: number) =>
    api.get('/expenses/analytics/monthly-comparison', { params: { current_month: month, current_year: year } }),
};

// Account endpoints
export const accountApi = {
  getAll: (categoryId?: number) => api.get('/accounts/', { params: { category_id: categoryId } }),
  getById: (id: number) => api.get(`/accounts/${id}`),
  create: (data: any) => api.post('/accounts/', data),
  update: (id: number, data: any) => api.put(`/accounts/${id}`, data),
  delete: (id: number) => api.delete(`/accounts/${id}`),
  updateCreditLimit: (id: number, creditLimit: number) => 
    api.patch(`/accounts/${id}/credit-limit`, null, { params: { credit_limit: creditLimit } }),
  updateCategory: (id: number, categoryId: number) =>
    api.patch(`/accounts/${id}/category`, null, { params: { category_id: categoryId } }),
};

// Category endpoints
export const categoryApi = {
  getAll: () => api.get('/categories/'),
  getById: (id: number) => api.get(`/categories/${id}`),
  create: (data: any) => api.post('/categories/', data),
  update: (id: number, data: any) => api.put(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};

// Balance endpoints
export const balanceApi = {
  getAll: (year?: number) => api.get('/balances/', { params: { year } }),
  getByMonth: (month: string, year: number) => api.get(`/balances/${month}/${year}`),
  createOrUpdate: (data: any) => api.post('/balances/', data),
  delete: (id: number) => api.delete(`/balances/${id}`),
};

export default api;
