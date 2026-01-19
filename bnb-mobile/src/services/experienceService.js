import axios from 'axios';
import { API_URL } from '../config/api';

export const experienceService = {
  getAll: (category) => axios.get(`${API_URL}/experiences${category ? `?category=${category}` : ''}`),
  getById: (id) => axios.get(`${API_URL}/experiences/${id}`),
};
