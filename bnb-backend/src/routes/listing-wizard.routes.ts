/**
 * Listing Creation Wizard Routes
 * Multi-step wizard for creating property listings
 */

import { Router } from 'express';
import { Role } from '@prisma/client';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import {
  initializeWizard,
  getWizardState,
  updateStepData,
  validateStep,
  nextStep,
  previousStep,
  goToStep,
  saveStepData,
  getProgress,
  getValidationErrors,
  completeWizard,
  clearWizard,
  getAvailableAmenities,
  getCancellationPolicies,
  getPropertyTypes,
  uploadImages,
  getWizardSummary,
  saveWizardState,
  loadWizardState,
  getStepCompletionStatus
} from '../controllers/listing-wizard.controller.js';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);

// Wizard session management
router.post('/initialize', initializeWizard);
router.get('/:sessionId', getWizardState);
router.delete('/:sessionId', clearWizard);

// Step navigation and data management
router.put('/:sessionId/data', updateStepData);
router.post('/:sessionId/validate', validateStep);
router.post('/:sessionId/next', nextStep);
router.post('/:sessionId/previous', previousStep);
router.post('/:sessionId/goto', goToStep);
router.post('/:sessionId/save', saveStepData);

// Progress and status
router.get('/:sessionId/progress', getProgress);
router.get('/:sessionId/errors', getValidationErrors);
router.get('/:sessionId/summary', getWizardSummary);
router.get('/:sessionId/status', getStepCompletionStatus);

// Complete wizard
router.post('/:sessionId/complete', completeWizard);

// Persistent state management
router.post('/:sessionId/state/save', saveWizardState);
router.get('/:sessionId/state/load', loadWizardState);

// Image upload
router.post('/:sessionId/images', uploadImages);

// Reference data (public)
router.get('/amenities', getAvailableAmenities);
router.get('/cancellation-policies', getCancellationPolicies);
router.get('/property-types', getPropertyTypes);

export default router;
