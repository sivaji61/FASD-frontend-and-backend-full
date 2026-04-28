import api from './api';

export const workshopService = {
  getAll: async (params = {}) => {
    const response = await api.get('/api/workshops', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/api/workshops/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/api/workshops', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/api/workshops/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/api/workshops/${id}`);
    return response.data;
  },

  register: async (id) => {
    const response = await api.post(`/api/workshops/${id}/register`);
    return response.data;
  },

  unregister: async (id) => {
    const response = await api.delete(`/api/workshops/${id}/register`);
    return response.data;
  },

  getMyWorkshops: async () => {
    const response = await api.get('/api/workshops/my-workshops');
    return response.data;
  },

  addMaterial: async (workshopId, data) => {
    const response = await api.post(`/api/workshops/${workshopId}/materials`, data);
    return response.data;
  },

  deleteMaterial: async (materialId) => {
    const response = await api.delete(`/api/workshops/materials/${materialId}`);
    return response.data;
  },

  // Admin methods
  getAllWorkshopsForAdmin: async (params = {}) => {
    const response = await api.get('/api/workshops/admin/workshops', { params });
    return response.data;
  },

  bulkDeleteWorkshops: async (workshopIds) => {
    const response = await api.delete('/api/workshops/admin/workshops', { data: workshopIds });
    return response.data;
  },

  getWorkshopStats: async () => {
    const response = await api.get('/api/workshops/admin/workshops/stats');
    return response.data;
  },
};
