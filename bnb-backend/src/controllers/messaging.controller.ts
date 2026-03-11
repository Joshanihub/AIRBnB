/**
 * Enhanced Messaging Controller
 * Handles real-time messaging, notifications, and communication
 */

import { Request, Response } from 'express';
import { z } from 'zod';
import messagingService from '../services/messaging.service.js';
import logger from '../utils/logger.js';

// Validation schemas
const SendMessageSchema = z.object({
  receiver_id: z.number().positive(),
  content: z.string().min(1).max(2000),
  context_id: z.string().optional(),
  type: z.enum(['text', 'image', 'file', 'location']).optional().default('text'),
  metadata: z.any().optional()
});

const GetMessagesSchema = z.object({
  before: z.string().datetime().optional(),
  after: z.string().datetime().optional(),
  limit: z.number().positive().max(100).optional().default(50),
  offset: z.number().nonnegative().optional().default(0)
});

const GetConversationsSchema = z.object({
  unread_only: z.enum(['true', 'false']).optional().transform(val => val === 'true'),
  search: z.string().min(1).max(100).optional(),
  limit: z.number().positive().max(50).optional().default(20),
  offset: z.number().nonnegative().optional().default(0)
});

const CreateNotificationSchema = z.object({
  user_id: z.number().positive(),
  type: z.string().min(1).max(50),
  title: z.string().min(1).max(100),
  message: z.string().min(1).max(500),
  redirect_url: z.string().url().optional(),
  data: z.any().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
  channels: z.array(z.enum(['push', 'email', 'sms', 'in_app'])).optional()
});

const TypingSchema = z.object({
  receiver_id: z.number().positive(),
  is_typing: z.boolean()
});

/**
 * Send a message
 */
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const senderId = (req as any).user.id;
    const validatedData = SendMessageSchema.parse(req.body);

    logger.info('Sending message', {
      senderId,
      receiverId: validatedData.receiver_id,
      type: validatedData.type
    });

    const message = await messagingService.sendMessage(senderId, validatedData);

    res.status(201).json({
      success: true,
      data: message,
      message: 'Message sent successfully'
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Send message failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to send message',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get messages between two users
 */
export const getMessages = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { otherUserId } = req.params;
    const filters = GetMessagesSchema.parse(req.query);

    if (!otherUserId || isNaN(parseInt(otherUserId))) {
      return res.status(400).json({
        success: false,
        error: 'Valid otherUserId is required'
      });
    }

    // Convert date strings to Date objects
    const processedFilters = {
      before: filters.before ? new Date(filters.before) : undefined,
      after: filters.after ? new Date(filters.after) : undefined,
      limit: filters.limit,
      offset: filters.offset
    };

    const messages = await messagingService.getMessages(
      userId,
      parseInt(otherUserId),
      processedFilters
    );

    res.json({
      success: true,
      data: messages,
      pagination: {
        limit: filters.limit,
        offset: filters.offset,
        total: messages.length
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Get messages failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get messages'
    });
  }
};

/**
 * Get user conversations
 */
export const getConversations = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const filters = GetConversationsSchema.parse(req.query);

    const conversations = await messagingService.getConversations(userId, filters);

    res.json({
      success: true,
      data: conversations,
      pagination: {
        limit: filters.limit,
        offset: filters.offset,
        total: conversations.length
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Get conversations failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get conversations'
    });
  }
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { senderId } = req.params;

    if (!senderId || isNaN(parseInt(senderId))) {
      return res.status(400).json({
        success: false,
        error: 'Valid senderId is required'
      });
    }

    await messagingService.markMessagesAsRead(parseInt(senderId), userId);

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error: any) {
    logger.error('Mark messages as read failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to mark messages as read'
    });
  }
};

/**
 * Create notification
 */
export const createNotification = async (req: Request, res: Response) => {
  try {
    const validatedData = CreateNotificationSchema.parse(req.body);

    // Only admins can create notifications for other users
    const currentUser = (req as any).user;
    if (currentUser.id !== validatedData.user_id && currentUser.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Insufficient permissions'
      });
    }

    const notification = await messagingService.createNotification(validatedData);

    res.status(201).json({
      success: true,
      data: notification,
      message: 'Notification created successfully'
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Create notification failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to create notification'
    });
  }
};

/**
 * Get user notifications
 */
export const getNotifications = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = parseInt(req.query.offset as string) || 0;

    const notifications = await messagingService.getNotifications(userId, limit, offset);

    res.json({
      success: true,
      data: notifications,
      pagination: {
        limit,
        offset,
        total: notifications.length
      }
    });
  } catch (error: any) {
    logger.error('Get notifications failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get notifications'
    });
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { notificationId } = req.params;

    if (!notificationId || isNaN(parseInt(notificationId))) {
      return res.status(400).json({
        success: false,
        error: 'Valid notificationId is required'
      });
    }

    await messagingService.markNotificationAsRead(parseInt(notificationId), userId);

    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error: any) {
    logger.error('Mark notification as read failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to mark notification as read'
    });
  }
};

/**
 * Get unread notification count
 */
export const getUnreadNotificationCount = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const count = await messagingService.getUnreadNotificationCount(userId);

    res.json({
      success: true,
      data: { unread_count: count }
    });
  } catch (error: any) {
    logger.error('Get notification count failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get notification count'
    });
  }
};

/**
 * Update typing status
 */
export const updateTypingStatus = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const validatedData = TypingSchema.parse(req.body);

    await messagingService.setTypingStatus(
      userId,
      validatedData.receiver_id,
      validatedData.is_typing
    );

    res.json({
      success: true,
      message: 'Typing status updated'
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Update typing status failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to update typing status'
    });
  }
};

/**
 * Delete message
 */
export const deleteMessage = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { messageId } = req.params;

    if (!messageId || isNaN(parseInt(messageId))) {
      return res.status(400).json({
        success: false,
        error: 'Valid messageId is required'
      });
    }

    await messagingService.deleteMessage(parseInt(messageId), userId);

    res.json({
      success: true,
      message: 'Message deleted successfully'
    });
  } catch (error: any) {
    logger.error('Delete message failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to delete message',
      message: error.message
    });
  }
};

/**
 * Block user
 */
export const blockUser = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { blockedUserId } = req.params;

    if (!blockedUserId || isNaN(parseInt(blockedUserId))) {
      return res.status(400).json({
        success: false,
        error: 'Valid blockedUserId is required'
      });
    }

    await messagingService.blockUser(userId, parseInt(blockedUserId));

    res.json({
      success: true,
      message: 'User blocked successfully'
    });
  } catch (error: any) {
    logger.error('Block user failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to block user',
      message: error.message
    });
  }
};

/**
 * Get messaging stats
 */
export const getMessagingStats = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    // Get various stats
    const [unreadMessages, unreadNotifications, totalConversations] = await Promise.all([
      // Unread messages count (simplified - in production you'd optimize this)
      messagingService.getConversations(userId, { unread_only: true }).then(convs => 
        convs.reduce((sum, conv) => sum + conv.unread_count, 0)
      ),
      messagingService.getUnreadNotificationCount(userId),
      messagingService.getConversations(userId, { limit: 100 }).then(convs => convs.length)
    ]);

    res.json({
      success: true,
      data: {
        unread_messages: unreadMessages,
        unread_notifications: unreadNotifications,
        total_conversations: totalConversations,
        online_status: true // In production, check actual online status
      }
    });
  } catch (error: any) {
    logger.error('Get messaging stats failed', {
      error: error.message,
      userId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get messaging stats'
    });
  }
};

const messagingController = {
  sendMessage,
  getMessages,
  getConversations,
  markMessagesAsRead,
  createNotification,
  getNotifications,
  markNotificationAsRead,
  getUnreadNotificationCount,
  updateTypingStatus,
  deleteMessage,
  blockUser,
  getMessagingStats
};

export default messagingController;
