import React from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';
import App from './App.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './index.css';

// Automatically handle 401 responses for axios requests
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    if (status === 401 && !url.includes('/api/auth/login')) {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(error);
  }
);

// Automatically attach JWT token to all backend API requests
const originalFetch = window.fetch;
window.fetch = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  const isBackendApi = typeof url === 'string' && url.includes('/api/');

  if (token && isBackendApi) {
    const headers = new Headers(options.headers || {});
    if (!headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    options = { ...options, headers };
  }

  const response = await originalFetch(url, options);

  // If token is invalid/expired on protected routes, clear session cleanly
  if (response.status === 401 && isBackendApi && !url.includes('/api/auth/login')) {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    if (window.location.pathname !== '/') {
      window.location.href = '/';
    }
  }

  return response;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);