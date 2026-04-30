import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import axios from 'axios'
import './index.css'
import App from './App.jsx'

// 🔌 Global Connection Setup to Backend
const baseURL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8080';

// 1. Configure Axios globally
axios.defaults.baseURL = baseURL;

// 2. Override Fetch globally to ensure 100% connection in both dev and prod builds
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  let [resource, config] = args;
  
  // Proxy all root-relative fetch requests to the backend API
  if (typeof resource === 'string' && resource.startsWith('/')) {
    resource = `${baseURL}${resource}`;
  }

  // Auto-inject Authorization header for all API requests
  const token = localStorage.getItem('token');
  if (token && resource.startsWith(baseURL)) {
    config = config || {};
    config.headers = config.headers || {};
    
    if (config.headers instanceof Headers) {
      if (!config.headers.has('Authorization')) {
        config.headers.set('Authorization', `Bearer ${token}`);
      }
    } else {
      // Plain object headers
      const hasAuth = Object.keys(config.headers).some(k => k.toLowerCase() === 'authorization');
      if (!hasAuth) {
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
  }

  return originalFetch(resource, config);
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
