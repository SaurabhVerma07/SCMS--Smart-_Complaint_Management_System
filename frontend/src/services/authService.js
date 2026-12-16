import api from './api';

export const registerUser = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  return data;
};

export const loginUser = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  return data;
};

export const fetchCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export const fetchPublicDepartments = async () => {
  const { data } = await api.get('/departments');
  return data;
};

export const fetchPublicCategories = async (departmentId = '') => {
  const params = departmentId ? { department: departmentId } : {};
  const { data } = await api.get('/categories', { params });
  return data;
};
