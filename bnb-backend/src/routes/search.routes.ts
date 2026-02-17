import { Router } from 'express';
import * as searchController from '../controllers/search.controller.js';

const router = Router();

// Search rooms with advanced filters
router.get('/rooms', searchController.searchRooms);

// Search stays (alias for rooms)
router.get('/stays', searchController.searchRooms);

// Get search suggestions
router.get('/suggestions', searchController.getSearchSuggestions);

// Get popular destinations
router.get('/destinations/popular', searchController.getPopularDestinations);

// Get outcome categories
router.get('/outcomes', searchController.getOutcomes);

// Get experience categories
router.get('/categories', searchController.getCategories);

// Search experiences
router.get('/experiences', searchController.searchExperiences);

// Search services
router.get('/services', searchController.searchServices);

export default router;
