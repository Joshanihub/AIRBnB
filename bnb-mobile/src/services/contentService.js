import axios from 'axios';
import { API_URL } from '../config/api';

export const contentService = {
  getServices: () => axios.get(`${API_URL}/admin/services`),
  getFeaturedContent: () => axios.get(`${API_URL}/admin/featured-content`),
};
