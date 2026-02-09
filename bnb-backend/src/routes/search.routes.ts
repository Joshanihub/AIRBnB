import { Router } from 'express';
import * as searchController from '../controllers/search.controller.js';
import * as enhancedSearchController from '../controllers/enhanced-search.controller.js';
import * as amenitiesController from '../controllers/amenities.controller.js';
import { optionalAuthMiddleware } from '../middleware/optional-auth.middleware.js';

const router = Router();

// Apply optional auth middleware to all search routes
router.use(optionalAuthMiddleware);

router.get("/rooms", searchController.searchRooms);
router.get("/stays", enhancedSearchController.searchStays);
router.get("/outcomes", searchController.getOutcomeCategories);
router.get("/categories", searchController.getSearchCategories);
router.get("/services", searchController.getSearchCategories);
router.get("/amenities", amenitiesController.getAmenities);

export default router;
