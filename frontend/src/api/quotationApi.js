import api from './axios';

// ----- Admin and customer -----
// projectId is optional. Customers never receive drafts
export const getQuotations = async (projectId) =>
  (await api.get('/quotations', { params: { projectId } })).data;

export const getQuotation = async (id) => (await api.get(`/quotations/${id}`)).data;

// ----- Admin only -----
// data: { projectId, items: [{ description, quantity, price }] }
export const createQuotation = async (data) => (await api.post('/quotations', data)).data;

// Only the items can be changed
export const updateQuotation = async (id, items) =>
  (await api.put(`/quotations/${id}`, { items })).data;

export const sendQuotation = async (id) =>
  (await api.patch(`/quotations/${id}/send`)).data;

// ----- Customer only -----
// status: 'approved' | 'rejected'
export const respondToQuotation = async (id, status) =>
  (await api.patch(`/quotations/${id}/respond`, { status })).data;