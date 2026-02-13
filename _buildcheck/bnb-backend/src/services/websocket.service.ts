/**
 * WebSocket Service for Real-Time Notifications
 * Handles WebSocket connections and real-time message delivery
 */

import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import logger from '../utils/logger.js';

const prisma = new PrismaClient();

interface AuthenticatedSocket extends Socket {
  userId?: number;
  email?: string;
  role?: string;
}

interface NotificationPayload {
  id: string;
  userId: number;
  type: string;
  title: string;
  message: string;
  actionUrl?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export class WebSocketService {
  private io: SocketIOServer;
  private connectedUsers: Map<number, Set<string>> = new Map();
  private userSockets: Map<string, number> = new Map();

  constructor(server: HTTPServer) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: process.env.FRONTEND_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
      },
      transports: ['websocket', 'polling']
    });

    this.setupMiddleware();
    this.setupEventHandlers();
    
    logger.info('WebSocket service initialized');
  }

  /**
   * Setup authentication middleware for WebSocket connections
   */
  private setupMiddleware() {
    this.io.use(async (socket: any, next: any) => {
      try {
        const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
          return next(new Error('Authentication token required'));
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
        
        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
          select: { 
            id: true, 
            email: true, 
            role: true,
            is_active: true 
          }
        });

        if (!user || !user.is_active) {
          return next(new Error('Invalid or inactive user'));
        }

        // Attach user info to socket
        socket.userId = user.id;
        socket.email = user.email;
        socket.role = user.role;

        logger.info(`WebSocket user authenticated: ${user.id} (${user.role})`);
        next();
      } catch (error) {
        logger.warn('WebSocket authentication failed:', error);
        next(new Error('Authentication failed'));
      }
    });
  }

  /**
   * Setup event handlers for WebSocket connections
   */
  private setupEventHandlers() {
    this.io.on('connection', (socket: AuthenticatedSocket) => {
      const userId = socket.userId!;
      
      // Track user connection
      if (!this.connectedUsers.has(userId)) {
        this.connectedUsers.set(userId, new Set());
      }
      this.connectedUsers.get(userId)!.add(socket.id);
      this.userSockets.set(socket.id, userId);

      logger.info(`User ${userId} connected via WebSocket. Socket ID: ${socket.id}`);
      logger.info(`Total connected users: ${this.connectedUsers.size}`);

      // Join user to their personal room
      socket.join(`user:${userId}`);

      // Join role-based rooms for admin notifications
      if (socket.role === 'SUPER_ADMIN') {
        socket.join('admin:all');
        socket.join('admin:super_admin');
      } else if (socket.role === 'HOST') {
        socket.join('admin:hosts');
      }

      // Send unread notifications count on connection
      this.sendUnreadCount(userId);

      // Handle disconnect
      socket.on('disconnect', (reason) => {
        this.handleDisconnect(socket, reason);
      });

      // Handle mark as read
      socket.on('mark_notification_read', async (data: { notificationIds: string[] }) => {
        try {
          await this.markNotificationsAsRead(data.notificationIds, userId);
          
          // Broadcast updated unread count
          this.sendUnreadCount(userId);
        } catch (error) {
          logger.error('Error marking notification as read:', error);
          socket.emit('error', { message: 'Failed to mark notification as read' });
        }
      });

      // Handle mark all as read
      socket.on('mark_all_read', async () => {
        try {
          await this.markAllNotificationsAsRead(userId);
          this.sendUnreadCount(userId);
        } catch (error) {
          logger.error('Error marking all notifications as read:', error);
          socket.emit('error', { message: 'Failed to mark all notifications as read' });
        }
      });

      // Handle typing indicators for chat
      socket.on('typing_start', (data: { roomId: string }) => {
        socket.to(`room:${data.roomId}`).emit('user_typing', {
          userId,
          isTyping: true
        });
      });

      socket.on('typing_stop', (data: { roomId: string }) => {
        socket.to(`room:${data.roomId}`).emit('user_typing', {
          userId,
          isTyping: false
        });
      });

      // Handle joining chat rooms
      socket.on('join_room', (roomId: string) => {
        socket.join(`room:${roomId}`);
        logger.info(`User ${userId} joined room ${roomId}`);
      });

      // Handle leaving chat rooms
      socket.on('leave_room', (roomId: string) => {
        socket.leave(`room:${roomId}`);
        logger.info(`User ${userId} left room ${roomId}`);
      });

      // Send connection confirmation
      socket.emit('connected', {
        userId,
        message: 'Connected to real-time notifications',
        timestamp: new Date().toISOString()
      });
    });
  }

  /**
   * Handle socket disconnection
   */
  private handleDisconnect(socket: AuthenticatedSocket, reason: string) {
    const userId = socket.userId!;
    
    // Remove socket from tracking
    const userSockets = this.connectedUsers.get(userId);
    if (userSockets) {
      userSockets.delete(socket.id);
      
      if (userSockets.size === 0) {
        this.connectedUsers.delete(userId);
      }
    }
    
    this.userSockets.delete(socket.id);
    
    logger.info(`User ${userId} disconnected. Reason: ${reason}`);
    logger.info(`Total connected users: ${this.connectedUsers.size}`);
  }

  /**
   * Send notification to specific user
   */
  async sendNotificationToUser(userId: number, notification: NotificationPayload) {
    try {
      const userSockets = this.connectedUsers.get(userId);
      
      if (userSockets && userSockets.size > 0) {
        // User is online - send via WebSocket
        this.io.to(`user:${userId}`).emit('notification', {
          ...notification,
          delivered: true,
          timestamp: new Date().toISOString()
        });

        logger.info(`Real-time notification sent to user ${userId}`);
      } else {
        // User is offline - notification will be stored in database
        logger.info(`User ${userId} offline - notification stored in database`);
      }
    } catch (error) {
      logger.error('Error sending real-time notification:', error);
    }
  }

  /**
   * Send notification to all admins
   */
  async sendNotificationToAdmins(notification: Omit<NotificationPayload, 'userId'>, adminRole?: string) {
    try {
      const room = adminRole === 'SUPER_ADMIN' ? 'admin:super_admin' : 'admin:all';
      
      this.io.to(room).emit('admin_notification', {
        ...notification,
        delivered: true,
        timestamp: new Date().toISOString()
      });

      logger.info(`Admin notification sent to room: ${room}`);
    } catch (error) {
      logger.error('Error sending admin notification:', error);
    }
  }

  /**
   * Send booking status updates
   */
  async sendBookingUpdate(userId: number, bookingId: string, status: string, message: string) {
    try {
      this.io.to(`user:${userId}`).emit('booking_update', {
        bookingId,
        status,
        message,
        timestamp: new Date().toISOString()
      });

      logger.info(`Booking update sent to user ${userId}: ${status}`);
    } catch (error) {
      logger.error('Error sending booking update:', error);
    }
  }

  /**
   * Send chat message
   */
  async sendChatMessage(roomId: string, message: any) {
    try {
      this.io.to(`room:${roomId}`).emit('chat_message', {
        ...message,
        timestamp: new Date().toISOString()
      });

      logger.info(`Chat message sent to room ${roomId}`);
    } catch (error) {
      logger.error('Error sending chat message:', error);
    }
  }

  /**
   * Send unread count to user
   */
  private async sendUnreadCount(userId: number) {
    try {
      const unreadCount = await prisma.notification.count({
        where: {
          user_id: userId,
          is_read: false
        }
      });

      this.io.to(`user:${userId}`).emit('unread_count', {
        count: unreadCount,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      logger.error('Error sending unread count:', error);
    }
  }

  /**
   * Mark notifications as read
   */
  private async markNotificationsAsRead(notificationIds: string[], userId: number) {
    await prisma.notification.updateMany({
      where: {
        id: { in: notificationIds.map(id => parseInt(id)) },
        user_id: userId
      },
      data: {
        is_read: true
      }
    });
  }

  /**
   * Mark all notifications as read for user
   */
  private async markAllNotificationsAsRead(userId: number) {
    await prisma.notification.updateMany({
      where: {
        user_id: userId,
        is_read: false
      },
      data: {
        is_read: true
      }
    });
  }

  /**
   * Get connection statistics
   */
  getStats() {
    return {
      connectedUsers: this.connectedUsers.size,
      totalConnections: this.userSockets.size,
      usersByRole: this.getUsersByRole()
    };
  }

  /**
   * Get users grouped by role
   */
  private getUsersByRole() {
    const stats: Record<string, number> = {};
    
    for (const [userId, sockets] of this.connectedUsers) {
      // This would need to be tracked differently in a real implementation
      // For now, just return connection counts
    }
    
    return stats;
  }

  /**
   * Broadcast system-wide notification
   */
  async broadcastSystemNotification(notification: {
    title: string;
    message: string;
    type: 'info' | 'warning' | 'error' | 'maintenance';
  }) {
    try {
      this.io.emit('system_notification', {
        ...notification,
        timestamp: new Date().toISOString()
      });

      logger.info(`System notification broadcasted: ${notification.title}`);
    } catch (error) {
      logger.error('Error broadcasting system notification:', error);
    }
  }
}

// Singleton instance
let websocketService: WebSocketService | null = null;

export const initializeWebSocket = (server: HTTPServer): WebSocketService => {
  if (!websocketService) {
    websocketService = new WebSocketService(server);
  }
  return websocketService;
};

export const getWebSocketService = (): WebSocketService | null => {
  return websocketService;
};
