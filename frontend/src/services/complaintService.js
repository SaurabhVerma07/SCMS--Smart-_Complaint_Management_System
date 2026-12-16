import api from './api';

export const submitComplaint = async (formData) => {
  const { data } = await api.post('/complaints', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const fetchMyComplaints = async (params = {}) => {
  const { data } = await api.get('/complaints/my', { params });
  return data;
};

export const fetchComplaintDetail = async (id) => {
  const { data } = await api.get(`/complaints/${id}`);
  return data;
};
