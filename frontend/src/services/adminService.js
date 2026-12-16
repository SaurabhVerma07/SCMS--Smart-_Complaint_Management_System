import api from './api';

export const fetchAdminStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data;
};

export const fetchAdminComplaints = async (params = {}) => {
  const { data } = await api.get('/admin/complaints', { params });
  return data;
};

export const assignComplaintToOfficer = async (complaintId, payload) => {
  const { data } = await api.put(`/admin/complaints/${complaintId}/assign`, payload);
  return data;
};

export const fetchAdminOfficers = async (params = {}) => {
  const { data } = await api.get('/admin/officers', { params });
  return data;
};

export const fetchAdminUsers = async (params = {}) => {
  const { data } = await api.get('/admin/users', { params });
  return data;
};

export const createAdminUser = async (payload) => {
  const { data } = await api.post('/admin/users', payload);
  return data;
};

export const toggleAdminUserStatus = async (userId, isActive) => {
  const { data } = await api.patch(`/admin/users/${userId}`, { isActive });
  return data;
};

export const fetchAdminDepartments = async () => {
  const { data } = await api.get('/admin/departments');
  return data;
};

export const createAdminDepartment = async (payload) => {
  const { data } = await api.post('/admin/departments', payload);
  return data;
};

export const updateAdminDepartment = async (id, payload) => {
  const { data } = await api.put(`/admin/departments/${id}`, payload);
  return data;
};

export const deleteAdminDepartment = async (id) => {
  const { data } = await api.delete(`/admin/departments/${id}`);
  return data;
};

export const fetchAdminCategories = async (params = {}) => {
  const { data } = await api.get('/admin/categories', { params });
  return data;
};

export const createAdminCategory = async (payload) => {
  const { data } = await api.post('/admin/categories', payload);
  return data;
};

export const updateAdminCategory = async (id, payload) => {
  const { data } = await api.put(`/admin/categories/${id}`, payload);
  return data;
};

export const deleteAdminCategory = async (id) => {
  const { data } = await api.delete(`/admin/categories/${id}`);
  return data;
};
