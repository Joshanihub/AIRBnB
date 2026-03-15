import axios from 'axios';
import { API_URL } from '../config/api';

export const contentService = {
  getServices: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/services`);
      return response;
    } catch (error) {
      console.error('Failed to fetch services:', error.message);
      throw error;
    }
  },
  getFeaturedContent: async () => {
    try {
      const response = await axios.get(`${API_URL}/rooms`);
      return response;
    } catch (error) {
      console.error('Failed to fetch featured content:', error.message);
      throw error;
    }
  },
};
