import { Router } from 'express';
import {
  getUserDisputes,
  getAllDisputes,
  createDispute,
  updateDisputeStatus,
  getDisputeById,
  getDisputeTypes,
  getDisputeStatistics
} from '../controllers/dispute.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.get('/types', getDisputeTypes);

// Protected routes (require authentication)
router.get('/', authenticate, getUserDisputes);
router.get('/:id', authenticate, getDisputeById);
router.post('/', authenticate, createDispute);

// Admin routes
router.get('/admin/all', authenticate, requireRole(['SUPER_ADMIN', 'ADMIN']), getAllDisputes);
router.put('/:id/status', authenticate, requireRole(['SUPER_ADMIN', 'ADMIN']), updateDisputeStatus);
router.get('/admin/statistics', authenticate, requireRole(['SUPER_ADMIN', 'ADMIN']), getDisputeStatistics);

export default router;
