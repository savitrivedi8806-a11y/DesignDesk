import api from './axios';

// Uploads must be sent as FormData; the file field must be named "file"
const toFormData = (data) => {
  const form = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null) form.append(key, value);
  });
  return form;
};

// ----- Admin and customer -----
// projectId is optional
export const getDesigns = async (projectId) =>
  (await api.get('/designs', { params: { projectId } })).data;

export const getDesign = async (id) => (await api.get(`/designs/${id}`)).data;

// Files are protected, so they are downloaded with the token.
// Returns { url, type } for use in <img>, <iframe> or a link.
export const getDesignFile = async (id) => {
  try {
    const { data } = await api.get(`/designs/${id}/file`, { responseType: 'blob' });
    // The backend sends JSON when the design is an external link
    if (data.type.includes('application/json')) {
      const { fileUrl } = JSON.parse(await data.text());
      return { url: fileUrl, type: '' };
    }
    return { url: URL.createObjectURL(data), type: data.type };
  } catch (error) {
    // Turn the error back into JSON so getErrorMessage can read it
    if (error.response?.data instanceof Blob) {
      error.response.data = await error.response.data
        .text()
        .then(JSON.parse)
        .catch(() => ({}));
    }
    throw error;
  }
};

// ----- Admin only -----
// data: { projectId, title, type: 'layout' | '3d', file }
export const createDesign = async (data) =>
  (await api.post('/designs', toFormData(data))).data;

// data: { title, type, file }  (all optional)
export const updateDesign = async (id, data) =>
  (await api.put(`/designs/${id}`, toFormData(data))).data;

export const sendDesign = async (id) => (await api.patch(`/designs/${id}/send`)).data;

export const deleteDesign = async (id) => (await api.delete(`/designs/${id}`)).data;

// ----- Customer only -----
// status: 'approved' | 'changes requested'
export const respondToDesign = async (id, status) =>
  (await api.patch(`/designs/${id}/respond`, { status })).data;