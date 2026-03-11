import { Router } from 'express';
import {
  getExperiences,
  getExperienceById,
  createExperience,
  updateExperience,
  deleteExperience,
  getExperienceCategories
} from '../controllers/experience.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/', getExperiences);
router.get('/categories', getExperienceCategories);
router.get('/:id', getExperienceById);

// Protected routes (require authentication)
router.post('/', authenticate, requireRole(['HOST', 'SUPER_ADMIN']), createExperience);
router.put('/:id', authenticate, requireRole(['HOST', 'SUPER_ADMIN']), updateExperience);
router.delete('/:id', authenticate, requireRole(['HOST', 'SUPER_ADMIN']), deleteExperience);

export default router;
