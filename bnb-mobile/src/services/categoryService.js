import axios from 'axios';
import { API_URL } from '../config/api';

export const categoryService = {
  getAll: () => axios.get(`${API_URL}/admin/outcome-categories`),
};
