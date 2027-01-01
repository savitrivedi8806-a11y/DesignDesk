import api from './axios';

// ----- Admin and customer -----
// Admin gets all; customer gets only their own projects' requests.
// projectId is optional
export const getChangeRequests = async (projectId) =>
  (await api.get('/change-requests', { params: { projectId } })).data;

export const getChangeRequest = async (id) =>
  (await api.get(`/change-requests/${id}`)).data;

// ----- Customer only -----
// data: { projectId, designId (optional), description }
export const createChangeRequest = async (data) =>
  (await api.post('/change-requests', data)).data;

// Only the description can be edited, and only while pending
export const editChangeRequest = async (id, description) =>
  (await api.put(`/change-requests/${id}`, { description })).data;

// Only while pending
export const cancelChangeRequest = async (id) =>
  (await api.patch(`/change-requests/${id}/cancel`)).data;

// ----- Admin only -----
// data: { adminReply, status: 'pending' | 'accepted' | 'rejected' | 'done' }
export const replyToChangeRequest = async (id, data) =>
  (await api.patch(`/change-requests/${id}/reply`, data)).data;