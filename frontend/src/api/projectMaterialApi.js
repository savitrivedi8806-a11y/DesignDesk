import api from './axios';

// ----- Admin and customer -----
// projectId is optional. Customer gets only their own projects' materials.
// Each item has materialId as a material object: { _id, name, category, unit }
// (admin also gets stockQty, costPrice and supplier details)
export const getProjectMaterials = async (projectId) =>
  (await api.get('/project-materials', { params: { projectId } })).data;

// ----- Admin only -----
// data: { projectId, materialId, quantity }
export const assignMaterial = async (data) =>
  (await api.post('/project-materials', data)).data;

// Only the quantity can be changed
export const updateProjectMaterial = async (id, quantity) =>
  (await api.put(`/project-materials/${id}`, { quantity })).data;

export const removeProjectMaterial = async (id) =>
  (await api.delete(`/project-materials/${id}`)).data;