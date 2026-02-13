import axios from 'axios';
import { API_URL } from '../config/api';

export const amenityService = {
  getAll: () => axios.get(`${API_URL}/rooms/amenities`),
};
