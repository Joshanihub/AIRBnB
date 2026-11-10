import express, { Router } from 'express';
import {
  createRoom,
  getRoom,
  getHostRooms,
  updateRoom,
  deleteRoom,
  publishRoom,
  unpublishRoom,
  searchRooms,
  addRoomImage,
  deleteRoomImage,
  aiSearchRooms,
  getFeaturedRooms,
  getAmenities,
} from '../controllers/rooms.controller.js';
import { authenticate, optionalAuth, requireRole } from '../middleware/auth.middleware.js';
import { validateRequest, createRoomSchema, updateRoomSchema } from '../middleware/validate.js';
import { aiRateLimitMiddleware } from '../middleware/aiRateLimiter.js';
import { validateAISearchQuery } from '../middleware/aiValidation.js';

const router: Router = express.Router();

/**
 * Public routes
 */

/**
 * GET /api/v1/rooms/search
 * Search all published rooms
 */
router.get('/search', optionalAuth, searchRooms);

/**
 * POST /api/v1/rooms/ai-search
 * Search all published rooms using AI
 * Rate-limited and input-validated
 */
router.post('/ai-search', authenticate, aiRateLimitMiddleware, validateAISearchQuery, aiSearchRooms);

/**
 * GET /api/v1/rooms/featured
 * Get featured rooms
 */
router.get('/featured', optionalAuth, getFeaturedRooms);

/**
 * GET /api/v1/rooms/amenities
 * Get all available amenities
 */
router.get('/amenities', getAmenities);

/**
 * GET /api/v1/rooms/:id
 * Get a specific room
 */
router.get('/:id', optionalAuth, getRoom);

/**
 * Protected routes (require authentication)
 */

/**
 * POST /api/v1/rooms
 * Create a new room
 */
router.post('/', authenticate, requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), validateRequest({ body: createRoomSchema }), createRoom);

/**
 * GET /api/v1/rooms/host/my-rooms
 * Get host's rooms
 */
router.get('/host/my-rooms', authenticate, getHostRooms);

/**
 * PATCH /api/v1/rooms/:id
 * Update a room
 */
router.patch('/:id', authenticate, requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), validateRequest({ body: updateRoomSchema }), updateRoom);

/**
 * DELETE /api/v1/rooms/:id
 * Delete a room
 */
router.delete('/:id', authenticate, requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), deleteRoom);

/**
 * POST /api/v1/rooms/:id/publish
 * Publish a room
 */
router.post('/:id/publish', authenticate, requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), publishRoom);

/**
 * POST /api/v1/rooms/:id/unpublish
 * Unpublish a room
 */
router.post('/:id/unpublish', authenticate, requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), unpublishRoom);

/**
 * POST /api/v1/rooms/:id/images
 * Add room image
 */
router.post('/:id/images', authenticate, requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), addRoomImage);

/**
 * DELETE /api/v1/rooms/images/:imageId
 * Delete room image
 */
router.delete('/images/:imageId', authenticate, requireRole('HOST', 'ADMIN', 'SUPER_ADMIN'), deleteRoomImage);

export default router;
