import api from './axios';

// ----- Admin only -----
// Sorted by name
export const getMaterials = async () => (await api.get('/materials')).data;

export const getMaterial = async (id) => (await api.get(`/materials/${id}`)).data;

// data: { name, category, unit, stockQty, costPrice, supplierName, supplierPhone }
export const createMaterial = async (data) => (await api.post('/materials', data)).data;

export const updateMaterial = async (id, data) =>
  (await api.put(`/materials/${id}`, data)).data;

export const deleteMaterial = async (id) => (await api.delete(`/materials/${id}`)).data;