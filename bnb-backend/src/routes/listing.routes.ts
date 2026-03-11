/**
 * Listing Routes
 * Handles complete listing lifecycle endpoints
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  createListing,
  updateListing,
  getListing,
  getMyListings,
  submitForReview,
  approveListing,
  rejectListing,
  suspendListing,
  archiveListing,
  searchListings,
  getListingTypes,
  getListingStatuses
} from '../controllers/listing.controller.js';

const router = Router();

// Public routes
router.get('/types', getListingTypes);
router.get('/statuses', getListingStatuses);
router.get('/search', searchListings);
router.get('/:id', getListing);

// Protected routes (require authentication)
router.use(authenticate);

// Host listing management
router.post('/', createListing);
router.get('/my/listings', getMyListings);
router.put('/:id', updateListing);
router.post('/:id/submit-review', submitForReview);
router.delete('/:id/archive', archiveListing);

// Admin-only routes (protected by permission middleware in controllers)
router.post('/:id/approve', approveListing);
router.post('/:id/reject', rejectListing);
router.post('/:id/suspend', suspendListing);

export default router;
