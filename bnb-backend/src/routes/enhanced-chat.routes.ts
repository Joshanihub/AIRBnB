/**
 * Enhanced Chat Routes
 * Comprehensive real-time messaging API endpoints
 */

import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  initializeChatService,
  getChatService,
  createConversation,
  getConversations,
  getConversation,
  getMessages,
  sendMessage,
  markMessagesRead,
  getOnlineUsers,
  searchUsers,
  getConversationStats,
  deleteConversation,
  leaveConversation,
  sendTypingIndicator
} from '../controllers/enhanced-chat.controller';

const router = Router();

// Apply authentication to all routes
router.use(authenticate);

// Conversation management
router.post('/conversations', createConversation);
router.get('/conversations', getConversations);
router.get('/conversations/:conversationId', getConversation);

// Message management
router.get('/conversations/:conversationId/messages', getMessages);
router.post('/conversations/:conversationId/messages', sendMessage);
router.put('/conversations/:conversationId/messages/read', markMessagesRead);

// Typing indicators
router.post('/conversations/:conversationId/typing', sendTypingIndicator);

// Conversation management
router.delete('/conversations/:conversationId', deleteConversation);
router.post('/conversations/:conversationId/leave', leaveConversation);

// User management
router.get('/users/online', getOnlineUsers);
router.get('/users/search', searchUsers);

// Statistics
router.get('/statistics', getConversationStats);

// Export service initializer for app.ts
export { initializeChatService, getChatService };
export default router;
