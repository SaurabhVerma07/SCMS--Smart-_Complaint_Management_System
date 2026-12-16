import api from './api';

export const fetchOfficerStats = async () => {
  const { data } = await api.get('/officer/stats');
  return data;
};

export const fetchOfficerComplaints = async (params = {}) => {
  const { data } = await api.get('/officer/complaints', { params });
  return data;
};

export const fetchOfficerComplaintDetail = async (id) => {
  const { data } = await api.get(`/officer/complaints/${id}`);
  return data;
};

export const updateOfficerComplaintStatus = async (id, payload) => {
  const { data } = await api.put(`/officer/complaints/${id}/status`, payload);
  return data;
};
