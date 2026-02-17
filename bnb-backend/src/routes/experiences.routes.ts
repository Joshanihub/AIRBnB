import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth.middleware.js';
import * as experiencesController from '../controllers/experiences.controller.js';
import { Role } from '@prisma/client';

const router = Router();

// Get all experiences
router.get('/', experiencesController.getAllExperiences);

// Get featured experiences
router.get('/featured', experiencesController.getAllExperiences);

// Get experience by ID
router.get('/:id', experiencesController.getExperienceById);

// Search experiences
router.get('/search', experiencesController.getAllExperiences);

// Create a new experience (admin only)
router.post('/', authenticate, requireRole([Role.SUPER_ADMIN]), experiencesController.createExperience);

// Update an experience (admin only)
router.put('/:id', authenticate, requireRole([Role.SUPER_ADMIN]), experiencesController.updateExperience);

// Delete an experience (admin only)
router.delete('/:id', authenticate, requireRole([Role.SUPER_ADMIN]), experiencesController.deleteExperience);

export default router;
