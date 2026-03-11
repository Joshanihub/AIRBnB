/**
 * Enhanced Messaging Routes
 * Real-time messaging and notifications endpoints
 */

import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as messagingController from '../controllers/messaging.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = Router();

// All messaging routes require authentication
router.use(authenticate);

// Rate limiting for messaging endpoints
const messagingRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many messaging requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to all routes
router.use(messagingRateLimit);

/**
 * @route GET /api/v1/messaging/conversations
 * @desc Get user's conversations
 * @access Private
 */
router.get('/conversations', messagingController.getConversations);

/**
 * @route GET /api/v1/messaging/messages/:otherUserId
 * @desc Get messages between two users
 * @access Private
 */
router.get('/messages/:otherUserId', messagingController.getMessages);

/**
 * @route POST /api/v1/messaging/send
 * @desc Send a message
 * @access Private
 */
router.post('/send', messagingController.sendMessage);

/**
 * @route POST /api/v1/messaging/messages/:senderId/read
 * @desc Mark messages as read
 * @access Private
 */
router.post('/messages/:senderId/read', messagingController.markMessagesAsRead);

/**
 * @route DELETE /api/v1/messaging/messages/:messageId
 * @desc Delete a message
 * @access Private
 */
router.delete('/messages/:messageId', messagingController.deleteMessage);

/**
 * @route POST /api/v1/messaging/typing
 * @desc Update typing status
 * @access Private
 */
router.post('/typing', messagingController.updateTypingStatus);

/**
 * @route POST /api/v1/messaging/block/:blockedUserId
 * @desc Block a user
 * @access Private
 */
router.post('/block/:blockedUserId', messagingController.blockUser);

/**
 * @route GET /api/v1/messaging/notifications
 * @desc Get user notifications
 * @access Private
 */
router.get('/notifications', messagingController.getNotifications);

/**
 * @route POST /api/v1/messaging/notifications
 * @desc Create notification (admin only)
 * @access Private
 */
router.post('/notifications', messagingController.createNotification);

/**
 * @route POST /api/v1/messaging/notifications/:notificationId/read
 * @desc Mark notification as read
 * @access Private
 */
router.post('/notifications/:notificationId/read', messagingController.markNotificationAsRead);

/**
 * @route GET /api/v1/messaging/notifications/unread/count
 * @desc Get unread notification count
 * @access Private
 */
router.get('/notifications/unread/count', messagingController.getUnreadNotificationCount);

/**
 * @route GET /api/v1/messaging/stats
 * @desc Get messaging statistics
 * @access Private
 */
router.get('/stats', messagingController.getMessagingStats);

export default router;
