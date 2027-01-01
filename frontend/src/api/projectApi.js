import api from './axios';

// ----- Admin and customer -----
// Admin gets all projects; customer gets only their own
export const getProjects = async () => (await api.get('/projects')).data;

export const getProject = async (id) => (await api.get(`/projects/${id}`)).data;

// ----- Admin only -----
// data: { title, customerId, enquiryId, siteAddress, startDate, endDate, status }
export const createProject = async (data) => (await api.post('/projects', data)).data;

export const updateProject = async (id, data) =>
  (await api.put(`/projects/${id}`, data)).data;

export const archiveProject = async (id) =>
  (await api.patch(`/projects/${id}/archive`)).data;

// data: { designerName, designerPhone }  (both required)
export const setDesigner = async (id, data) =>
  (await api.put(`/projects/${id}/designer`, data)).data;

export const removeDesigner = async (id) =>
  (await api.delete(`/projects/${id}/designer`)).data;