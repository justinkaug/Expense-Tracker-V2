import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

export const recurringExpenseApi = {
  getAll: (activeOnly: boolean = false) => 
    axios.get(`${API_BASE_URL}/recurring-expenses/`, { params: { active_only: activeOnly } }),
  
  getById: (id: number) => 
    axios.get(`${API_BASE_URL}/recurring-expenses/${id}`),
  
  create: (data: any) => 
    axios.post(`${API_BASE_URL}/recurring-expenses/`, data),
  
  update: (id: number, data: any) => 
    axios.put(`${API_BASE_URL}/recurring-expenses/${id}`, data),
  
  delete: (id: number) => 
    axios.delete(`${API_BASE_URL}/recurring-expenses/${id}`),
  
  toggle: (id: number) => 
    axios.post(`${API_BASE_URL}/recurring-expenses/${id}/toggle`),
  
  generateDue: () => 
    axios.post(`${API_BASE_URL}/recurring-expenses/generate`),
};
