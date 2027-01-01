import api from './axios';

// ----- Admin -----
// Each item has customerId as { _id, name, email, phone }
export const getEnquiries = async () => (await api.get('/enquiries')).data;

// Here customerId is only the id string
export const getEnquiry = async (id) => (await api.get(`/enquiries/${id}`)).data;

// data: { customerId, meetingDate, meetingNotes, requirements, budget, status }
export const createEnquiry = async (data) => (await api.post('/enquiries', data)).data;

export const updateEnquiry = async (id, data) =>
  (await api.put(`/enquiries/${id}`, data)).data;

export const deleteEnquiry = async (id) => (await api.delete(`/enquiries/${id}`)).data;

// ----- Customer -----
// Returns only _id, requirements and meetingDate
export const getMyRequirements = async () => (await api.get('/enquiries/mine')).data;