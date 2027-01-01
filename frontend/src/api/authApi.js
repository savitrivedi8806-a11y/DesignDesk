import api from './axios';

// POST /api/auth/login  ->  { token, user }
export const login = async (email, password) => {
  const { data } = await api.post('/auth/login', { email, password });
  return data;
};

// GET /api/auth/me  ->  the logged-in user (needs a token)
export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};