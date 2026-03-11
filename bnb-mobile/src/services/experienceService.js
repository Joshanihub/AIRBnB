import axios from 'axios';
import { API_URL } from '../config/api';

export const experienceService = {
  getAll: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return axios.get(`${API_URL}/experiences${queryString ? `?${queryString}` : ''}`);
  },
  getById: (id) => axios.get(`${API_URL}/experiences/${id}`),
  getCategories: () => axios.get(`${API_URL}/experiences/categories`),
  create: (data) => axios.post(`${API_URL}/experiences`, data),
  update: (id, data) => axios.put(`${API_URL}/experiences/${id}`, data),
  delete: (id) => axios.delete(`${API_URL}/experiences/${id}`),
};
