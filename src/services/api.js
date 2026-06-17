import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

// Users
export const userService = {
  search: (query) => api.get(`/users/search?query=${query}`),
  getAll: () => api.get('/users'),
};

// Chats
export const chatService = {
  getMyChats: () => api.get('/chats'),
  createOrGetChat: (userId) => api.post('/chats', { userId }),
};

// Messages
export const messageService = {
  getMessages: (chatId) => api.get(`/messages/${chatId}`),
};

export default api;
