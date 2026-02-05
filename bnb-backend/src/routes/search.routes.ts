import { Router } from 'express';
import * as searchController from '../controllers/search.controller.js';
import { optionalAuthMiddleware } from '../middleware/optional-auth.middleware.js';

const router = Router();

// Apply optional auth middleware to all search routes
router.use(optionalAuthMiddleware);

router.get("/rooms", searchController.searchRooms);
router.get("/outcomes", searchController.getOutcomeCategories);

export default router;
