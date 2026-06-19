import apiClient from './api';

const login = async (email, password) => {
  const payload = { email, password };
  const response = await apiClient.post('/auth/login', payload);
  return response.data;
};

const register = async (payload) => {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
};

export default { login, register };
