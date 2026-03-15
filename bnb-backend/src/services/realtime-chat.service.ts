/**
 * Real-time Chat Service with Socket.io Integration
 * Handles real-time messaging between users with full functionality
 */

import { Server as SocketIOServer } from 'socket.io';
import { Server } from 'http';
import * as jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

export interface ChatMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  type: 'text' | 'image' | 'file' | 'location' | 'system';
  metadata?: any;
  is_read: boolean;
  reply_to_id?: number;
  created_at: Date;
  updated_at: Date;
}

export interface Conversation {
  id: number;
  user1_id: number;
  user2_id: number;
  last_message_at: Date;
  created_at: Date;
  updated_at: Date;
}

export interface ConversationParticipant {
  id: number;
  conversation_id: number;
  user_id: number;
  is_active: boolean;
  last_seen_at?: Date;
  is_online: boolean;
  joined_at: Date;
}

class RealTimeChatService {
  private io: SocketIOServer;
  private onlineUsers: Map<number, Set<string>> = new Map(); // userId -> Set of socketIds
  private cleanupInterval?: NodeJS.Timeout;

  constructor(server: Server) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"]
      }
    });

    this.setupSocketHandlers();
    this.startCleanupInterval();
    logger.info('Real-time Chat Service initialized with Socket.io');
  }

  private startCleanupInterval() {
    // Clean up offline users every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanupOfflineUsers();
    }, 5 * 60 * 1000);
  }

  private async cleanupOfflineUsers() {
    const now = new Date();
    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);

    // Mark users as offline if they haven't been seen for 5 minutes
    await (prisma as any).conversationParticipant.updateMany({
      where: {
        isOnline: true,
        lastSeenAt: {
          lt: fiveMinutesAgo
        }
      },
      data: {
        isOnline: false
      }
    }).catch((error: any) => {
      logger.error('Error cleaning up offline users:', error);
    });
  }

  private setupSocketHandlers() {
    // Authentication middleware
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token;
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
          select: { id: true, name: true, email: true, is_active: true }
        });

        if (!user || !user.is_active) {
          return next(new Error('Invalid user'));
        }

        socket.data.user = user;
        next();
      } catch (error) {
        logger.error('Socket authentication error:', error);
        next(new Error('Authentication failed'));
      }
    });

    this.io.on('connection', (socket) => {
      const userId = socket.data.user.id;
      logger.info(`User ${userId} connected with socket ${socket.id}`);

      // Add user to online users
      this.addOnlineUser(userId, socket.id);

      // Setup event handlers
      this.setupSocketEventHandlers(socket);

      // Handle disconnection
      socket.on('disconnect', () => {
        logger.info(`User ${userId} disconnected from socket ${socket.id}`);
        this.removeOnlineUser(userId, socket.id);
      });
    });
  }

  private setupSocketEventHandlers(socket: any) {
    const userId = socket.data.user.id;

    // Join conversation
    socket.on('join_conversation', async (data: { conversationId: number }) => {
      await this.handleJoinConversation(socket, data);
    });

    // Leave conversation
    socket.on('leave_conversation', async (data: { conversationId: number }) => {
      await this.handleLeaveConversation(socket, data);
    });

    // Send message
    socket.on('send_message', async (data: { conversationId: number; content: string; type?: string; metadata?: any; replyToId?: number }) => {
      await this.handleSendMessage(socket, data);
    });

    // Typing indicators
    socket.on('typing_start', async (data: { conversationId: number }) => {
      await this.handleTypingStart(socket, data);
    });

    socket.on('typing_stop', async (data: { conversationId: number }) => {
      await this.handleTypingStop(socket, data);
    });

    // Mark messages as read
    socket.on('mark_messages_read', async (data: { conversationId: number }) => {
      await this.handleMarkMessagesRead(socket, data);
    });

    // Get conversations
    socket.on('get_conversations', async () => {
      await this.handleGetConversations(socket);
    });

    // Get messages
    socket.on('get_messages', async (data: { conversationId: number; limit?: number }) => {
      await this.handleGetMessages(socket, data);
    });

    // Update user status
    socket.on('update_status', async (data: { status: 'online' | 'away' | 'busy' }) => {
      await this.handleUpdateStatus(socket, data);
    });
  }

  private async handleJoinConversation(socket: any, data: { conversationId: number }) {
    try {
      const { conversationId } = data;
      const userId = socket.data.user.id;

      // Verify user is participant in conversation
      let participant = await (prisma as any).conversationParticipant.findFirst({
        where: {
          conversationId: conversationId,
          userId: userId,
          isActive: true
        }
      });

      // If participant doesn't exist, create it (for backward compatibility)
      if (!participant) {
        // Verify user is part of conversation
        const conversation = await prisma.conversation.findFirst({
          where: {
            id: conversationId,
            OR: [
              { user1_id: userId },
              { user2_id: userId }
            ]
          }
        });

        if (!conversation) {
          socket.emit('error', { message: 'Not authorized to join this conversation' });
          return;
        }

        // Create participant record
        participant = await (prisma as any).conversationParticipant.create({
          data: {
            conversationId: conversationId,
            userId: userId,
            isActive: true,
            isOnline: true,
            lastSeenAt: new Date()
          }
        });
      } else {
        // Update participant status
        await (prisma as any).conversationParticipant.update({
          where: {
            conversationId_userId: {
              conversationId: conversationId,
              userId: userId
            }
          },
          data: {
            lastSeenAt: new Date(),
            isOnline: true
          }
        });
      }

      // Join socket to conversation room
      socket.join(`conversation:${conversationId}`);

      // Notify other participants
      socket.to(`conversation:${conversationId}`).emit('user_joined', {
        conversationId,
        userId,
        timestamp: new Date()
      });

      // Send conversation info
      const conversation = await this.getConversationDetails(conversationId, userId);
      socket.emit('conversation_joined', conversation);

    } catch (error) {
      logger.error('Error joining conversation:', error);
      socket.emit('error', { message: 'Failed to join conversation' });
    }
  }

  private async handleLeaveConversation(socket: any, data: { conversationId: number }) {
    try {
      const { conversationId } = data;
      const userId = socket.data.user.id;

      // Update participant status
      await (prisma as any).conversationParticipant.updateMany({
        where: {
          conversationId: conversationId,
          userId: userId
        },
        data: {
          isOnline: false,
          lastSeenAt: new Date()
        }
      });

      // Leave socket room
      socket.leave(`conversation:${conversationId}`);

      // Notify other participants
      socket.to(`conversation:${conversationId}`).emit('user_left', {
        conversationId,
        userId,
        timestamp: new Date()
      });

    } catch (error) {
      logger.error('Error leaving conversation:', error);
      socket.emit('error', { message: 'Failed to leave conversation' });
    }
  }

  private async handleSendMessage(socket: any, data: { conversationId: number; content: string; type?: string; metadata?: any; replyToId?: number }) {
    try {
      const { conversationId, content, type = 'text', metadata, replyToId } = data;
      const userId = socket.data.user.id;

      // Verify user is participant in conversation
      const participant = await (prisma as any).conversationParticipant.findFirst({
        where: {
          conversationId: conversationId,
          userId: userId,
          isActive: true
        }
      });

      if (!participant) {
        socket.emit('error', { message: 'Not authorized to send messages in this conversation' });
        return;
      }

      // Get conversation to find receiver
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId }
      });

      if (!conversation) {
        socket.emit('error', { message: 'Conversation not found' });
        return;
      }

      const receiverId = conversation.user1_id === userId ? conversation.user2_id : conversation.user1_id;

      // Create message
      const message = await (prisma as any).message.create({
        data: {
          conversation_id: conversationId,
          sender_id: userId,
          receiver_id: receiverId,
          content,
          type: type,
          metadata: metadata || {},
          reply_to_id: replyToId
        }
      });

      // Update conversation's last message timestamp
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { last_message_at: new Date() }
      });

      // Broadcast message to conversation room
      this.io.to(`conversation:${conversationId}`).emit('new_message', {
        id: message.id,
        conversation_id: message.conversation_id,
        sender_id: message.sender_id,
        receiver_id: message.receiver_id,
        content: message.content,
        type: (message as any).type || 'text',
        metadata: (message as any).metadata || {},
        is_read: message.is_read,
        reply_to_id: (message as any).reply_to_id,
        created_at: message.created_at,
        updated_at: (message as any).updated_at || message.created_at,
        sender: { id: userId, name: socket.data.user.name, profile_picture_url: socket.data.user.profile_picture_url }
      });

      // Send to specific user if they're not in the conversation room
      const receiverSockets = this.onlineUsers.get(receiverId);
      if (receiverSockets) {
        receiverSockets.forEach(socketId => {
          this.io.to(socketId).emit('new_message', {
            id: message.id,
            conversation_id: message.conversation_id,
            sender_id: message.sender_id,
            receiver_id: message.receiver_id,
            content: message.content,
            type: (message as any).type || 'text',
            metadata: (message as any).metadata || {},
            is_read: message.is_read,
            reply_to_id: (message as any).reply_to_id,
            created_at: message.created_at,
            updated_at: (message as any).updated_at || message.created_at,
            sender: { id: userId, name: socket.data.user.name, profile_picture_url: socket.data.user.profile_picture_url }
          });
        });
      }

    } catch (error) {
      logger.error('Error sending message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  }

  private async handleTypingStart(socket: any, data: { conversationId: number }) {
    try {
      const { conversationId } = data;
      const userId = socket.data.user.id;

      // Broadcast typing indicator to conversation room (excluding sender)
      socket.to(`conversation:${conversationId}`).emit('user_typing', {
        conversationId,
        userId,
        isTyping: true
      });

    } catch (error) {
      logger.error('Error handling typing start:', error);
    }
  }

  private async handleTypingStop(socket: any, data: { conversationId: number }) {
    try {
      const { conversationId } = data;
      const userId = socket.data.user.id;

      // Broadcast typing indicator to conversation room (excluding sender)
      socket.to(`conversation:${conversationId}`).emit('user_typing', {
        conversationId,
        userId,
        isTyping: false
      });

    } catch (error) {
      logger.error('Error handling typing stop:', error);
    }
  }

  private async handleMarkMessagesRead(socket: any, data: { conversationId: number }) {
    try {
      const { conversationId } = data;
      const userId = socket.data.user.id;

      // Mark messages as read for this user
      await prisma.message.updateMany({
        where: {
          conversation_id: conversationId,
          receiver_id: userId,
          is_read: false
        },
        data: {
          is_read: true
        }
      });

      // Update participant's last seen
      await (prisma as any).conversationParticipant.updateMany({
        where: {
          conversationId: conversationId,
          userId: userId
        },
        data: {
          lastSeenAt: new Date()
        }
      });

      // Notify other participants
      socket.to(`conversation:${conversationId}`).emit('messages_read', {
        conversationId,
        userId,
        timestamp: new Date()
      });

    } catch (error) {
      logger.error('Error marking messages as read:', error);
      socket.emit('error', { message: 'Failed to mark messages as read' });
    }
  }

  private async handleGetConversations(socket: any) {
    try {
      const userId = socket.data.user.id;

      const conversations = await prisma.conversation.findMany({
        where: {
          OR: [
            { user1_id: userId },
            { user2_id: userId }
          ]
        },
        orderBy: { last_message_at: 'desc' }
      });

      socket.emit('conversations_list', conversations);

    } catch (error) {
      logger.error('Error getting conversations:', error);
      socket.emit('error', { message: 'Failed to get conversations' });
    }
  }

  private async handleGetMessages(socket: any, data: { conversationId: number; limit?: number }) {
    try {
      const { conversationId, limit = 50 } = data;
      const userId = socket.data.user.id;

      // Verify user is participant in conversation
      const participant = await (prisma as any).conversationParticipant.findFirst({
        where: {
          conversationId: conversationId,
          userId: userId,
          isActive: true
        }
      });

      if (!participant) {
        socket.emit('error', { message: 'Not authorized to view messages in this conversation' });
        return;
      }

      const messages = await prisma.message.findMany({
        where: { conversation_id: conversationId },
        orderBy: { created_at: 'desc' },
        take: limit
      });

      socket.emit('messages_list', messages.reverse());

    } catch (error) {
      logger.error('Error getting messages:', error);
      socket.emit('error', { message: 'Failed to get messages' });
    }
  }

  private async handleUpdateStatus(socket: any, data: { status: 'online' | 'away' | 'busy' }) {
    try {
      const { status } = data;
      const userId = socket.data.user.id;

      // Update user's online status in all conversations
      await (prisma as any).conversationParticipant.updateMany({
        where: { userId: userId },
        data: {
          isOnline: status === 'online',
          lastSeenAt: new Date()
        }
      });

      // Broadcast status change to all conversations
      const conversations = await (prisma as any).conversationParticipant.findMany({
        where: { userId: userId },
        select: { conversationId: true }
      });

      conversations.forEach(({ conversationId }: { conversationId: number }) => {
        socket.to(`conversation:${conversationId}`).emit('user_status_changed', {
          userId,
          status,
          timestamp: new Date()
        });
      });

    } catch (error) {
      logger.error('Error updating user status:', error);
    }
  }

  private async getConversationDetails(conversationId: number, userId: number): Promise<any> {
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { user1_id: userId },
          { user2_id: userId }
        ]
      }
    });

    return conversation;
  }
  private addOnlineUser(userId: number, socketId: string) {
    if (!this.onlineUsers.has(userId)) {
      this.onlineUsers.set(userId, new Set());
    }
    this.onlineUsers.get(userId)!.add(socketId);

    // Mark user as online in database
    (prisma as any).conversationParticipant.updateMany({
      where: { userId: userId },
      data: {
        isOnline: true,
        lastSeenAt: new Date()
      }
    }).catch((error: any) => {
      logger.error('Error marking user as online:', error);
    });
  }

  private removeOnlineUser(userId: number, socketId: string) {
    const userSockets = this.onlineUsers.get(userId);
    if (userSockets) {
      userSockets.delete(socketId);
      if (userSockets.size === 0) {
        this.onlineUsers.delete(userId);

        // Mark user as offline in database
        (prisma as any).conversationParticipant.updateMany({
          where: { userId: userId },
          data: {
            isOnline: false,
            lastSeenAt: new Date()
          }
        }).catch((error: any) => {
          logger.error('Error marking user as offline:', error);
        });
      }
    }
  }

  // Public methods for external use
  public getOnlineUsers(): number[] {
    return Array.from(this.onlineUsers.keys());
  }

  public isUserOnline(userId: number): boolean {
    return this.onlineUsers.has(userId);
  }

  public getConnectedUsersCount(): number {
    return this.onlineUsers.size;
  }

  public async createConversation(user1Id: number, user2Id: number): Promise<Conversation> {
    // Check if conversation already exists
    let conversation = await prisma.conversation.findFirst({
      where: {
        OR: [
          { user1_id: user1Id, user2_id: user2Id },
          { user1_id: user2Id, user2_id: user1Id }
        ]
      }
    });

    if (!conversation) {
      // Create new conversation
      conversation = await prisma.conversation.create({
        data: {
          user1_id: user1Id,
          user2_id: user2Id
        }
      });

      // Create participant records
      await (prisma as any).conversationParticipant.createMany({
        data: [
          {
            conversationId: conversation.id,
            userId: user1Id,
            isActive: true,
            isOnline: false
          },
          {
            conversationId: conversation.id,
            userId: user2Id,
            isActive: true,
            isOnline: false
          }
        ]
      });
    }

    return conversation;
  }

  public async sendMessage(conversationId: number, senderId: number, content: string, type: string = 'text', metadata?: any, replyToId?: number): Promise<ChatMessage | null> {
    try {
      // Get conversation to find receiver
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId }
      });

      if (!conversation) {
        throw new Error('Conversation not found');
      }

      const receiverId = conversation.user1_id === senderId ? conversation.user2_id : conversation.user1_id;

      const message = await (prisma as any).message.create({
        data: {
          conversation_id: conversationId,
          sender_id: senderId,
          receiver_id: receiverId,
          content,
          type: type,
          metadata: metadata || {},
          reply_to_id: replyToId
        }
      });

      // Update conversation's last message timestamp
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { last_message_at: new Date() }
      });

      return {
        id: message.id,
        conversation_id: message.conversation_id,
        sender_id: message.sender_id,
        receiver_id: message.receiver_id,
        content: message.content,
        type: (message as any).type || 'text',
        metadata: (message as any).metadata || {},
        is_read: message.is_read,
        reply_to_id: (message as any).reply_to_id,
        created_at: message.created_at,
        updated_at: (message as any).updated_at || message.created_at
      } as ChatMessage;
    } catch (error) {
      logger.error('Error sending message:', error);
      return null;
    }
  }

  public destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.io.close();
  }
}

export default RealTimeChatService;
