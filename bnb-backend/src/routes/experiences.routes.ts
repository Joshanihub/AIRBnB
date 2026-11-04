import { Router } from 'express';
import * as experiencesController from '../controllers/experiences.controller.js';

const router = Router();

/**
 * Experiences Routes
 * Public endpoints for browsing experiences/activities
 */

// Get featured experiences
router.get('/featured', experiencesController.getFeaturedExperiences);

// Get all active experiences
router.get('/', experiencesController.getExperiences);

// Get single experience by ID
router.get('/:id', experiencesController.getExperienceById);

export default router;
