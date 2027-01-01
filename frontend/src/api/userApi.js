import api from './axios';

// ----- Admin: manage customers -----
export const getCustomers = async () => (await api.get('/users')).data;

export const getCustomer = async (id) => (await api.get(`/users/${id}`)).data;

// data: { name, email, password, phone, address }
export const createCustomer = async (data) => (await api.post('/users', data)).data;

export const updateCustomer = async (id, data) => (await api.put(`/users/${id}`, data)).data;

export const deactivateCustomer = async (id) =>
  (await api.patch(`/users/${id}/deactivate`)).data;

// ----- Logged-in user: own account -----
export const updateProfile = async (data) => (await api.put('/users/me', data)).data;

// data: { currentPassword, newPassword }
export const changePassword = async (data) => (await api.put('/users/me/password', data)).data;