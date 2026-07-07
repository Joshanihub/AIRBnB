import express, { Router } from 'express';
import { getOutcomes } from '../controllers/search.controller.js';

const router: Router = express.Router();

/**
 * Public routes
 */

/**
 * GET /api/v1/search/outcomes
 * Get all search outcomes
 */
router.get('/outcomes', getOutcomes);

export default router;
