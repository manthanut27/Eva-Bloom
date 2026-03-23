import axios from 'axios';

// Create an Axios instance
// Given Vite's proxy config, we use relative URL '/api'
// In production, this might look like import.meta.env.VITE_API_URL
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

export default api;
