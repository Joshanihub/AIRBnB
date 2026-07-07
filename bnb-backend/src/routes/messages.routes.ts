import { Router } from 'express';
import {
  sendMessage,
  getConversations,
  getConversationMessages,
  markAsRead,
  deleteMessage,
  getUnreadCount,
  searchMessages,
  getMessageById,
  blockUser,
  unblockUser,
  getBlockedUsers,
} from '../controllers/messages.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validateRequest, sendMessageSchema, blockUserSchema, unblockUserSchema } from '../middleware/validate.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * Messages endpoints
 */

// Send a message
router.post('/', validateRequest({ body: sendMessageSchema }), sendMessage);

// Get all conversations for user
router.get('/conversations', getConversations);

// Get unread count
router.get('/unread-count', getUnreadCount);

// Get messages in a conversation
router.get('/:otherUserId', getConversationMessages);

// Get message by ID
router.get('/message/:messageId', getMessageById);

// Mark messages as read in a conversation
router.patch('/:conversationId/read', markAsRead);

// Delete a message
router.delete('/:messageId', deleteMessage);

// Search messages in a conversation
router.get('/:otherUserId/search', searchMessages);

/**
 * Block/Unblock endpoints
 */

// Block a user
router.post('/block', validateRequest({ body: blockUserSchema }), blockUser);

// Unblock a user
router.post('/unblock', validateRequest({ body: unblockUserSchema }), unblockUser);

// Get blocked users
router.get('/block/list', getBlockedUsers);

export default router;
