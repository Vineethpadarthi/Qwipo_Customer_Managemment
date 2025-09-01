import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth tokens here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.error('Unauthorized access');
    } else if (error.response?.status === 500) {
      console.error('Server error');
    }
    
    return Promise.reject(error);
  }
);

// Customer API functions
export const customerAPI = {
  // Get all customers with pagination and search
  getAll: (params = {}) => {
    return api.get('/customers', { params });
  },

  // Search customers
  search: (params = {}) => {
    return api.get('/customers/search', { params });
  },

  // Get customer by ID
  getById: (id) => {
    return api.get(`/customers/${id}`);
  },

  // Create new customer
  create: (data) => {
    return api.post('/customers', data);
  },

  // Update customer
  update: (id, data) => {
    return api.put(`/customers/${id}`, data);
  },

  // Delete customer
  delete: (id) => {
    return api.delete(`/customers/${id}`);
  },

  // Get customer addresses
  getAddresses: (id) => {
    return api.get(`/customers/${id}/addresses`);
  },

  // Get customers with multiple addresses
  getMultipleAddresses: (params = {}) => {
    return api.get('/customers/multiple-addresses/list', { params });
  },

  // Mark customer as single address
  markAsSingleAddress: (id) => {
    return api.put(`/customers/${id}/single-address`);
  },
};

// Address API functions
export const addressAPI = {
  // Get all addresses with pagination and filters
  getAll: (params = {}) => {
    return api.get('/addresses', { params });
  },

  // Search addresses
  search: (params = {}) => {
    return api.get('/addresses/search', { params });
  },

  // Get address by ID
  getById: (id) => {
    return api.get(`/addresses/${id}`);
  },

  // Create new address
  create: (data) => {
    return api.post('/addresses', data);
  },

  // Update address
  update: (id, data) => {
    return api.put(`/addresses/${id}`, data);
  },

  // Delete address
  delete: (id) => {
    return api.delete(`/addresses/${id}`);
  },

  // Set address as primary
  setPrimary: (id) => {
    return api.put(`/addresses/${id}/set-primary`);
  },
};

// Health check
export const healthAPI = {
  check: () => {
    return api.get('/health');
  },
};

export default api;
