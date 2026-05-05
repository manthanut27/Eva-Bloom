import axios from 'axios';

// In production (Vercel), VITE_API_URL must point to the Render backend.
// In local dev, falls back to the Vite proxy on localhost:3000.
//
// IMPORTANT — trailing slash:
// Axios resolves paths relative to baseURL. If baseURL has NO trailing slash
// and a request path starts with '/' (e.g. '/auth/me'), Axios treats it as an
// absolute path and drops whatever comes after the host — meaning '/api' is lost.
// The trailing slash tells Axios to treat every path as relative to /api/.
const rawBase = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const baseURL = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export const api = axios.create({
  baseURL,
  withCredentials: true,   // Required for cross-origin HttpOnly cookies (Vercel ↔ Render)
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically attach our local backend JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
