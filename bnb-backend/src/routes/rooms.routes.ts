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
} from '../controllers/rooms.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';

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
router.post('/', authenticate, createRoom);

/**
 * GET /api/v1/rooms/host/my-rooms
 * Get host's rooms
 */
router.get('/host/my-rooms', authenticate, getHostRooms);

/**
 * PATCH /api/v1/rooms/:id
 * Update a room
 */
router.patch('/:id', authenticate, updateRoom);

/**
 * DELETE /api/v1/rooms/:id
 * Delete a room
 */
router.delete('/:id', authenticate, deleteRoom);

/**
 * POST /api/v1/rooms/:id/publish
 * Publish a room
 */
router.post('/:id/publish', authenticate, publishRoom);

/**
 * POST /api/v1/rooms/:id/unpublish
 * Unpublish a room
 */
router.post('/:id/unpublish', authenticate, unpublishRoom);

/**
 * POST /api/v1/rooms/:id/images
 * Add room image
 */
router.post('/:id/images', authenticate, addRoomImage);

/**
 * DELETE /api/v1/rooms/images/:imageId
 * Delete room image
 */
router.delete('/images/:imageId', authenticate, deleteRoomImage);

export default router;
