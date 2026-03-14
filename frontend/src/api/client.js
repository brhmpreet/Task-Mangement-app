import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const client = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default client;

export const authApi = {
  register(username, password) {
    return client.post('/api/auth/register', { username, password });
  },
  login(username, password) {
    return client.post('/api/auth/login', { username, password });
  },
};

export const tasksApi = {
  list() {
    return client.get('/api/tasks');
  },
  get(id) {
    return client.get(`/api/tasks/${id}`);
  },
  create(data) {
    return client.post('/api/tasks', data);
  },
  update(id, data) {
    return client.put(`/api/tasks/${id}`, data);
  },
  delete(id) {
    return client.delete(`/api/tasks/${id}`);
  },
};
