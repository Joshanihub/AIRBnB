/**
 * Enhanced Real-time Messaging Service
 * Handles messaging, notifications, and real-time communication
 */

import prisma from '../config/db.js';
import socketService from './socket.service.js';
import logger from '../utils/logger.js';
import { cacheService } from './cache.service.js';

export interface MessageData {
  receiver_id: number;
  content: string;
  context_id?: string;
  type?: 'text' | 'image' | 'file' | 'location';
  metadata?: any;
}

export interface NotificationData {
  user_id: number;
  type: string;
  title: string;
  message: string;
  redirect_url?: string;
  data?: any;
  priority?: 'low' | 'medium' | 'high';
  channels?: ('push' | 'email' | 'sms' | 'in_app')[];
}

export interface ConversationFilters {
  unread_only?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface MessageFilters {
  before?: Date;
  after?: Date;
  limit?: number;
  offset?: number;
}

export class MessagingService {
  /**
   * Send a message with real-time delivery
   */
  async sendMessage(senderId: number, messageData: MessageData): Promise<any> {
    const { receiver_id, content, context_id, type = 'text', metadata } = messageData;

    try {
      // Find or create conversation
      const user1_id = Math.min(senderId, receiver_id);
      const user2_id = Math.max(senderId, receiver_id);

      const conversation = await prisma.conversation.upsert({
        where: { user1_id_user2_id: { user1_id, user2_id } },
        update: { last_message_at: new Date() },
        create: { user1_id, user2_id }
      });

      // Create message with enhanced features
      const message = await prisma.message.create({
        data: {
          conversation_id: conversation.id,
          sender_id: senderId,
          receiver_id,
          content,
          context_id: context_id || null,
          translation: type === 'text' ? {
            original_language: 'en',
            auto_translated: false
          } : undefined,
          // Store message type and metadata in context_id field for now
          // In production, you'd extend the schema
        },
        include: {
          users_Message_sender_idTousers: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              trust_score: true,
              is_superhost: true
            }
          }
        }
      });

      // Send real-time notification
      const io = socketService.getIO();
      if (io) {
        // Emit to receiver
        io.to(`user_${receiver_id}`).emit('new_message', {
          id: message.id,
          conversation_id: conversation.id,
          sender_id: senderId,
          receiver_id,
          content,
          created_at: message.created_at,
          is_read: message.is_read,
          type,
          metadata
        });

        // Emit typing indicator cleared
        io.to(`user_${receiver_id}`).emit('user_stopped_typing', {
          senderId
        });
      }

      // Create notification for receiver
      await this.createNotification({
        user_id: receiver_id,
        type: 'new_message',
        title: 'New Message',
        message: `You have a new message`,
        redirect_url: `/messages/${senderId}`,
        data: {
          conversation_id: conversation.id,
          senderId: senderId,
          message_id: message.id
        },
        priority: 'medium',
        channels: ['in_app', 'push']
      });

      // Update user activity
      await this.updateUserActivity(senderId, 'message_sent');
      await this.updateUserActivity(receiver_id, 'message_received');

      logger.info('Message sent successfully', {
        senderId,
        receiver_id,
        messageId: message.id,
        context_id
      });

      return message;
    } catch (error) {
      logger.error('Failed to send message', {
        error: (error as Error).message,
        senderId,
        receiver_id
      });
      throw error;
    }
  }

  /**
   * Get messages between two users
   */
  async getMessages(userId: number, otherUserId: number, filters: MessageFilters = {}): Promise<any[]> {
    try {
      const { before, after, limit = 50, offset = 0 } = filters;

      const whereClause: any = {
        OR: [
          { sender_id: userId, receiver_id: otherUserId },
          { sender_id: otherUserId, receiver_id: userId }
        ]
      };

      if (before) {
        whereClause.created_at = { lt: before };
      }

      if (after) {
        whereClause.created_at = { gt: after };
      }

      const messages = await prisma.message.findMany({
        where: whereClause,
        orderBy: { created_at: 'desc' },
        take: limit,
        skip: offset,
        include: {
          users_Message_sender_idTousers: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              trust_score: true,
              is_superhost: true
            }
          }
        }
      });

      // Mark messages as read
      await this.markMessagesAsRead(otherUserId, userId);

      // Parse message type and metadata from context_id
      return messages.map(message => {
        let type = 'text';
        let metadata = null;

        if (message.context_id && message.context_id.includes(':')) {
          const parts = message.context_id.split(':');
          if (parts.length >= 2) {
            type = parts[1];
            try {
              metadata = parts[2] ? JSON.parse(parts[2]) : null;
            } catch {
              metadata = null;
            }
          }
        }

        return {
          ...message,
          type,
          metadata
        };
      });
    } catch (error) {
      logger.error('Failed to get messages', {
        error: (error as Error).message,
        userId,
        otherUserId
      });
      throw error;
    }
  }

  /**
   * Get user's conversations
   */
  async getConversations(userId: number, filters: ConversationFilters = {}): Promise<any[]> {
    try {
      const { unread_only = false, search, limit = 20, offset = 0 } = filters;

      const whereClause: any = {
        OR: [{ user1_id: userId }, { user2_id: userId }]
      };

      // Add search functionality
      if (search) {
        // For now, we'll filter after getting conversations
        // In production, you'd optimize this with proper joins
      }

      const conversations = await prisma.conversation.findMany({
        where: whereClause,
        include: {
          User1: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              business_name: true
            }
          },
          User2: {
            select: {
              id: true,
              name: true,
              profile_picture_url: true,
              business_name: true
            }
          },
          Message: {
            where: unread_only ? { receiver_id: userId, is_read: false } : undefined,
            orderBy: { created_at: 'desc' },
            take: 1
          }
        },
        orderBy: { last_message_at: 'desc' },
        take: limit,
        skip: offset
      });

      // Filter by search if provided
      let filteredConversations = conversations;
      if (search) {
        filteredConversations = conversations.filter(conv => {
          const counterpart = conv.user1_id === userId ? conv.User2 : conv.User1;
          return counterpart.name?.toLowerCase().includes(search.toLowerCase()) ||
                 counterpart.business_name?.toLowerCase().includes(search.toLowerCase());
        });
      }

      const formattedConversations = await Promise.all(
        filteredConversations.map(async (conversation: any) => {
          const counterpart = conversation.user1_id === userId ? conversation.User2 : conversation.User1;
          
          // Get unread count
          const unreadCount = await prisma.message.count({
            where: {
              conversation_id: conversation.id,
              receiver_id: userId,
              is_read: false
            }
          });

          // Get typing status from cache
          const isTyping = await cacheService.get(`typing:${userId}:${counterpart.id}`);

          return {
            id: counterpart.id,
            conversation_id: conversation.id,
            name: counterpart.name || 'User',
            business_name: counterpart.business_name || null,
            profile_picture_url: counterpart.profile_picture_url || null,
            is_online: false, // TODO: Add online status tracking
            last_seen: null, // TODO: Add last seen tracking
            last_message: conversation.Message[0]?.content || '',
            last_message_at: conversation.last_message_at,
            unread_count: unreadCount,
            is_typing: isTyping || false
          };
        })
      );

      return formattedConversations;
    } catch (error) {
      logger.error('Failed to get conversations', {
        error: (error as Error).message,
        userId
      });
      throw error;
    }
  }

  /**
   * Mark messages as read
   */
  async markMessagesAsRead(senderId: number, receiverId: number): Promise<void> {
    try {
      await prisma.message.updateMany({
        where: {
          sender_id: senderId,
          receiver_id: receiverId,
          is_read: false
        },
        data: { is_read: true }
      });

      // Notify sender that messages were read
      const io = socketService.getIO();
      if (io) {
        io.to(`user_${senderId}`).emit('messages_read', {
          readerId: receiverId
        });
      }
    } catch (error) {
      logger.error('Failed to mark messages as read', {
        error: (error as Error).message,
        senderId,
        receiverId
      });
    }
  }

  /**
   * Create notification
   */
  async createNotification(notificationData: NotificationData): Promise<any> {
    try {
      const notification = await prisma.notification.create({
        data: {
          user_id: notificationData.user_id,
          type: notificationData.type,
          title: notificationData.title,
          message: notificationData.message,
          redirect_url: notificationData.redirect_url || null
        }
      });

      // Send real-time notification
      socketService.sendNotification(notificationData.user_id, {
        type: notificationData.type,
        title: notificationData.title,
        message: notificationData.message,
        data: notificationData.data
      });

      // Cache notification count
      await this.updateNotificationCount(notificationData.user_id);

      logger.info('Notification created', {
        userId: notificationData.user_id,
        type: notificationData.type,
        notificationId: notification.id
      });

      return notification;
    } catch (error) {
      logger.error('Failed to create notification', {
        error: (error as Error).message,
        notificationData
      });
      throw error;
    }
  }

  /**
   * Get user notifications
   */
  async getNotifications(userId: number, limit = 20, offset = 0): Promise<any[]> {
    try {
      const notifications = await prisma.notification.findMany({
        where: { user_id: userId },
        orderBy: { created_at: 'desc' },
        take: limit,
        skip: offset
      });

      return notifications;
    } catch (error) {
      logger.error('Failed to get notifications', {
        error: (error as Error).message,
        userId
      });
      throw error;
    }
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(notificationId: number, userId: number): Promise<void> {
    try {
      await prisma.notification.updateMany({
        where: {
          id: notificationId,
          user_id: userId
        },
        data: { is_read: true }
      });

      await this.updateNotificationCount(userId);
    } catch (error) {
      logger.error('Failed to mark notification as read', {
        error: (error as Error).message,
        notificationId,
        userId
      });
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadNotificationCount(userId: number): Promise<number> {
    try {
      const cached = await cacheService.get(`notifications:${userId}:count`);
      if (cached) {
        return parseInt(cached);
      }

      const count = await prisma.notification.count({
        where: {
          user_id: userId,
          is_read: false
        }
      });

      await cacheService.set(`notifications:${userId}:count`, count.toString(), 300);
      return count;
    } catch (error) {
      logger.error('Failed to get notification count', {
        error: (error as Error).message,
        userId
      });
      return 0;
    }
  }

  /**
   * Update typing status
   */
  async setTypingStatus(userId: number, receiverId: number, isTyping: boolean): Promise<void> {
    try {
      if (isTyping) {
        await cacheService.set(`typing:${receiverId}:${userId}`, 'true', 10); // 10 seconds
      } else {
        await cacheService.set(`typing:${receiverId}:${userId}`, '0'); // Clear with 0
      }

      const io = socketService.getIO();
      if (io) {
        if (isTyping) {
          io.to(`user_${receiverId}`).emit('user_typing', { senderId: userId });
        } else {
          io.to(`user_${receiverId}`).emit('user_stopped_typing', { senderId: userId });
        }
      }
    } catch (error) {
      logger.error('Failed to update typing status', {
        error: (error as Error).message,
        userId,
        receiverId
      });
    }
  }

  /**
   * Update user activity
   */
  private async updateUserActivity(userId: number, activity: string): Promise<void> {
    try {
      await cacheService.set(`activity:${userId}`, activity, 300); // 5 minutes
    } catch (error) {
      logger.error('Failed to update user activity', {
        error: (error as Error).message,
        userId,
        activity
      });
    }
  }

  /**
   * Update notification count cache
   */
  private async updateNotificationCount(userId: number): Promise<void> {
    try {
      const count = await prisma.notification.count({
        where: {
          user_id: userId,
          is_read: false
        }
      });

      await cacheService.set(`notifications:${userId}:count`, count.toString(), 300);
    } catch (error) {
      logger.error('Failed to update notification count', {
        error: (error as Error).message,
        userId
      });
    }
  }

  /**
   * Delete message
   */
  async deleteMessage(messageId: number, userId: number): Promise<void> {
    try {
      const message = await prisma.message.findFirst({
        where: {
          id: messageId,
          OR: [
            { sender_id: userId },
            { receiver_id: userId }
          ]
        }
      });

      if (!message) {
        throw new Error('Message not found or access denied');
      }

      await prisma.message.delete({
        where: { id: messageId }
      });

      // Notify other user
      const otherUserId = message.sender_id === userId ? message.receiver_id : message.sender_id;
      const io = socketService.getIO();
      if (io) {
        io.to(`user_${otherUserId}`).emit('message_deleted', { messageId });
      }
    } catch (error) {
      logger.error('Failed to delete message', {
        error: (error as Error).message,
        messageId,
        userId
      });
      throw error;
    }
  }

  /**
   * Block/unblock user
   */
  async blockUser(userId: number, blockedUserId: number): Promise<void> {
    try {
      // In production, you'd have a separate blocked_users table
      // For now, we'll create a notification and handle blocking logic
      
      await this.createNotification({
        user_id: blockedUserId,
        type: 'user_blocked',
        title: 'User Blocked',
        message: 'You have been blocked by this user',
        priority: 'high'
      });

      logger.info('User blocked', { userId, blockedUserId });
    } catch (error) {
      logger.error('Failed to block user', {
        error: (error as Error).message,
        userId,
        blockedUserId
      });
      throw error;
    }
  }
}

const messagingServiceInstance = new MessagingService();
export default messagingServiceInstance;
