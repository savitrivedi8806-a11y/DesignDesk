import api from './axios';

// Admin:    { projects, totalExpenses, pendingRequests }
// Customer: { projects, pendingApprovals: { designs, quotations } }
// Each project is { _id, title, status }
export const getDashboard = async () => (await api.get('/dashboard')).data;