import api from './axios';

// ----- Admin and customer -----
// Latest due date first. projectId is optional
export const getInvoices = async (projectId) =>
  (await api.get('/invoices', { params: { projectId } })).data;

export const getInvoice = async (id) => (await api.get(`/invoices/${id}`)).data;

// ----- Admin only -----
// data: { projectId, amount, dueDate }  (invoiceNo and status are set by the backend)
export const createInvoice = async (data) => (await api.post('/invoices', data)).data;

// data: { amount, date (optional), method }
export const addPayment = async (id, data) =>
  (await api.post(`/invoices/${id}/payments`, data)).data;