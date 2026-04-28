import api from './api';

export const authService = {
  login: async (email, password) => {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  },

  register: async (fullName, email, password) => {
    const response = await api.post('/api/auth/register', { fullName, email, password });
    return response.data;
  },
};
