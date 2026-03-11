import axios from 'axios';
import { API_URL } from '../config/api';

// Mock data when backend is not available
const mockServices = [
  { id: 1, name: 'WiFi', icon: 'wifi' },
  { id: 2, name: 'Parking', icon: 'car' },
  { id: 3, name: 'Security', icon: 'shield' },
  { id: 4, name: 'Coffee', icon: 'coffee' },
];

const mockFeaturedContent = [
  { id: 1, title: 'Luxury Apartment', price: 120, image: 'https://via.placeholder.com/300x200' },
  { id: 2, title: 'Cozy Studio', price: 80, image: 'https://via.placeholder.com/300x200' },
  { id: 3, title: 'Beach House', price: 200, image: 'https://via.placeholder.com/300x200' },
];

export const contentService = {
  getServices: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/services`);
      return response;
    } catch (error) {
      console.warn('Backend not available, using mock services data');
      return { data: mockServices };
    }
  },
  getFeaturedContent: async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/featured-content`);
      return response;
    } catch (error) {
      console.warn('Backend not available, using mock featured content');
      return { data: mockFeaturedContent };
    }
  },
};
