import axios from 'axios';

// Shared client for the Colivio backend. Sends the JWT saved at login
// (localStorage "token") as a Bearer header on every request.
const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
