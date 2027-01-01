import api from './axios';

// ----- Admin and customer -----
// Oldest first. projectId is optional
export const getProgressList = async (projectId) =>
  (await api.get('/progress', { params: { projectId } })).data;

export const getProgress = async (id) => (await api.get(`/progress/${id}`)).data;

// Photos are protected, so each one is downloaded with the token.
// index is the photo's position in the photos array. Returns a URL for <img src>
export const getProgressPhoto = async (id, index) => {
  const { data } = await api.get(`/progress/${id}/photos/${index}`, {
    responseType: 'blob',
  });
  // The backend sends JSON when the photo is an external link
  if (data.type.includes('application/json')) {
    return JSON.parse(await data.text()).url;
  }
  return URL.createObjectURL(data);
};

// ----- Admin only -----
// data: { projectId, stage, status, date }
export const createProgress = async (data) => (await api.post('/progress', data)).data;

// data: { stage, status, date }
export const updateProgress = async (id, data) =>
  (await api.put(`/progress/${id}`, data)).data;

// files: a FileList or array from <input type="file" multiple>
export const addProgressPhotos = async (id, files) => {
  const form = new FormData();
  Array.from(files).forEach((file) => form.append('photos', file));
  return (await api.post(`/progress/${id}/photos`, form)).data;
};