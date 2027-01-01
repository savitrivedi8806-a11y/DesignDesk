import api from './axios';

// ----- Admin only -----
// Newest first. projectId is optional
export const getExpenses = async (projectId) =>
  (await api.get('/expenses', { params: { projectId } })).data;

export const getExpense = async (id) => (await api.get(`/expenses/${id}`)).data;

// data: { projectId, title, category, amount, date }
export const createExpense = async (data) => (await api.post('/expenses', data)).data;

export const updateExpense = async (id, data) =>
  (await api.put(`/expenses/${id}`, data)).data;

export const deleteExpense = async (id) => (await api.delete(`/expenses/${id}`)).data;

// Totals per project and category:
// [{ _id: { projectId, category }, total }]
export const getExpenseReport = async (projectId) =>
  (await api.get('/expenses/report', { params: { projectId } })).data;