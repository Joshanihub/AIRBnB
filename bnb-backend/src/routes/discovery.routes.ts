/**
 * Discovery Routes
 * Advanced search and discovery endpoints
 */

import { Router } from 'express';
import {
  discoverProperties,
  getPropertyRecommendations,
  getPersonalizedSearch,
  getTrendingProperties,
  getSmartSuggestions,
  discoverInArea,
  getPopularDestinations,
  getDiscoveryInsights,
  addRequestTiming
} from '../controllers/discovery.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// Add timing middleware to all routes
router.use(addRequestTiming);

// Public routes (no authentication required)
router.get('/discover', discoverProperties);
router.get('/trending', getTrendingProperties);
router.get('/suggestions', getSmartSuggestions);
router.get('/destinations', getPopularDestinations);
router.get('/insights', getDiscoveryInsights);
router.get('/area/:areaId', discoverInArea);

// Protected routes (require authentication)
router.use(authenticate);

// Personalized routes
router.get('/personalized', getPersonalizedSearch);

// Property recommendations
router.get('/recommendations/:propertyId', getPropertyRecommendations);

export default router;
