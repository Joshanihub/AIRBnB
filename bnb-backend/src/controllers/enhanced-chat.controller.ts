/**
 * Enhanced Chat Controller
 * Integrates with existing chat functionality for comprehensive messaging
 */

import { Request, Response } from 'express';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

let chatService: any = null;

// Initialize chat service (called from app.ts)
export const initializeChatService = (server: any) => {
  chatService = server;
  return chatService;
};

// Get chat service instance
export const getChatService = () => {
  if (!chatService) {
    throw new Error('Chat service not initialized');
  }
  return chatService;
};

// Create new conversation (using existing schema)
export const createConversation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { participantIds, type = 'direct', title, metadata } = req.body;
    const currentUserId = req.user!.id;

    if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ error: 'At least one participant is required' });
    }

    // For direct conversations, use existing conversation schema
    if (type === 'direct' && participantIds.length === 1) {
      const participantId = participantIds[0];
      const user1_id = Math.min(currentUserId, participantId);
      const user2_id = Math.max(currentUserId, participantId);

      // Check if conversation already exists
      const existingConversation = await prisma.conversation.findFirst({
        where: {
          user1_id,
          user2_id
        }
      });

      if (existingConversation) {
        return res.json({
          success: true,
          data: existingConversation,
          message: 'Conversation already exists'
        });
      }

      // Create new conversation
      const conversation = await prisma.conversation.create({
        data: {
          user1_id,
          user2_id,
          last_message_at: new Date()
        }
      });

      return res.json({
        success: true,
        data: conversation,
        message: 'Conversation created successfully'
      });
    }

    return res.status(400).json({ error: 'Only direct conversations are supported' });
  } catch (error: any) {
    logger.error('Error creating conversation:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get conversations for current user
export const getConversations = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const currentUserId = req.user!.id;

    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { user1_id: currentUserId },
          { user2_id: currentUserId }
        ]
      },
      include: {
        User1: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            business_name: true,
            is_active: true,
            is_superhost: true,
            trust_score: true
          }
        },
        User2: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            business_name: true,
            is_active: true,
            is_superhost: true,
            trust_score: true
          }
        },
        Message: {
          orderBy: { created_at: 'desc' },
          take: 1,
          include: {
            users_Message_sender_idTousers: {
              select: {
                id: true,
                name: true,
                profile_picture_url: true
              }
            }
          }
        }
      },
      orderBy: { last_message_at: 'desc' }
    });

    const formattedConversations = await Promise.all(
      conversations.map(async (conversation) => {
        const counterpart = conversation.user1_id === currentUserId ? conversation.User2 : conversation.User1;
        const unreadCount = await prisma.message.count({
          where: {
            conversation_id: conversation.id,
            receiver_id: currentUserId,
            is_read: false
          }
        });

        return {
          id: counterpart.id,
          conversation_id: conversation.id,
          name: counterpart.name || 'User',
          business_name: counterpart.business_name || null,
          profile_picture_url: counterpart.profile_picture_url || null,
          is_active: counterpart.is_active,
          is_superhost: counterpart.is_superhost,
          trust_score: counterpart.trust_score,
          last_message: conversation.Message[0]?.content || '',
          last_message_at: conversation.last_message_at,
          unread_count: unreadCount
        };
      })
    );

    res.json({
      success: true,
      data: formattedConversations
    });
  } catch (error: any) {
    logger.error('Error getting conversations:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get specific conversation
export const getConversation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { conversationId } = req.params;
    const currentUserId = req.user!.id;

    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(conversationId),
        OR: [
          { user1_id: currentUserId },
          { user2_id: currentUserId }
        ]
      },
      include: {
        User1: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            business_name: true,
            is_active: true,
            is_superhost: true,
            trust_score: true
          }
        },
        User2: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true,
            business_name: true,
            is_active: true,
            is_superhost: true,
            trust_score: true
          }
        }
      }
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    res.json({
      success: true,
      data: conversation
    });
  } catch (error: any) {
    logger.error('Error getting conversation:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get messages in a conversation
export const getMessages = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const currentUserId = req.user!.id;

    // Verify user is part of conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(conversationId),
        OR: [
          { user1_id: currentUserId },
          { user2_id: currentUserId }
        ]
      }
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const messages = await prisma.message.findMany({
      where: {
        conversation_id: parseInt(conversationId)
      },
      include: {
        users_Message_sender_idTousers: {
          select: {
            id: true,
            name: true,
            profile_picture_url: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
      skip,
      take: parseInt(limit as string)
    });

    res.json({
      success: true,
      data: messages.reverse(),
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        hasMore: messages.length === parseInt(limit as string)
      }
    });
  } catch (error: any) {
    logger.error('Error getting messages:', error);
    res.status(500).json({ error: error.message });
  }
};

// Send message (using existing sendMessage logic)
export const sendMessage = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { conversationId } = req.params;
    const { content, context_id } = req.body;
    const sender_id = req.user!.id;

    if (!content || content.trim() === '') {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Verify conversation and get receiver
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(conversationId),
        OR: [
          { user1_id: sender_id },
          { user2_id: sender_id }
        ]
      }
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    const receiver_id = conversation.user1_id === sender_id ? conversation.user2_id : conversation.user1_id;

    // Translation placeholder
    const translation = {
      original_language: 'en',
    };

    const message = await prisma.message.create({
      data: {
        conversation_id: conversation.id,
        sender_id,
        receiver_id,
        content,
        context_id: context_id ? String(context_id) : null,
        translation: translation as any,
      },
      include: {
        users_Message_sender_idTousers: { 
          select: { 
            id: true, 
            name: true, 
            profile_picture_url: true, 
            trust_score: true 
          } 
        }
      }
    });

    // Update conversation last_message_at
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { last_message_at: new Date() }
    });

    // TODO: Emit via Socket.io for real-time delivery when implemented
    // const io = socketService.getIO();
    // if (io) {
    //   io.to(`user_${receiver_id}`).emit('new_message', message);
    // }

    res.status(201).json({
      success: true,
      data: message
    });
  } catch (error: any) {
    logger.error('Error sending message:', error);
    res.status(500).json({ error: error.message });
  }
};

// Mark messages as read
export const markMessagesRead = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { conversationId } = req.params;
    const currentUserId = req.user!.id;

    // Verify user is part of conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(conversationId),
        OR: [
          { user1_id: currentUserId },
          { user2_id: currentUserId }
        ]
      }
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        conversation_id: parseInt(conversationId),
        receiver_id: currentUserId,
        is_read: false
      },
      data: { is_read: true }
    });

    res.json({
      success: true,
      message: 'Messages marked as read'
    });
  } catch (error: any) {
    logger.error('Error marking messages as read:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get online users (placeholder for future implementation)
export const getOnlineUsers = async (req: AuthRequest, res: Response) => {
  try {
    // TODO: Implement real-time user tracking
    res.json({
      success: true,
      data: [],
      message: 'Real-time user tracking not yet implemented'
    });
  } catch (error: any) {
    logger.error('Error getting online users:', error);
    res.status(500).json({ error: error.message });
  }
};

// Search users (using existing searchUsers logic)
export const searchUsers = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { query } = req.query;
    const currentUserId = req.user!.id;

    if (!query || typeof query !== 'string' || query.length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    const users = await prisma.user.findMany({
      where: {
        AND: [
          { id: { not: currentUserId } },
          { is_active: true },
          {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { business_name: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } }
            ]
          }
        ]
      },
      select: {
        id: true,
        name: true,
        business_name: true,
        profile_picture_url: true,
        role: true,
        is_superhost: true,
        trust_score: true,
        Room: {
          where: { is_active: true },
          select: { id: true, name: true, price_per_night: true, currency: true }
        }
      },
      take: 20,
      orderBy: [
        { is_superhost: 'desc' },
        { trust_score: 'desc' },
        { name: 'asc' }
      ]
    });

    const formattedUsers = users.map(user => ({
      id: user.id,
      name: user.name || 'Anonymous User',
      business_name: user.business_name,
      profile_picture_url: user.profile_picture_url,
      role: user.role,
      is_superhost: user.is_superhost,
      trust_score: user.trust_score,
      property_count: user.Room.length,
      sample_property: user.Room[0] || null
    }));

    res.json({
      success: true,
      data: formattedUsers
    });
  } catch (error: any) {
    logger.error('Error searching users:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get conversation statistics
export const getConversationStats = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const currentUserId = req.user!.id;

    const [totalConversations, unreadMessages, sentMessages, receivedMessages] = await Promise.all([
      prisma.conversation.count({
        where: {
          OR: [
            { user1_id: currentUserId },
            { user2_id: currentUserId }
          ]
        }
      }),
      prisma.message.count({
        where: {
          receiver_id: currentUserId,
          is_read: false
        }
      }),
      prisma.message.count({
        where: {
          sender_id: currentUserId
        }
      }),
      prisma.message.count({
        where: {
          receiver_id: currentUserId
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        total_conversations: totalConversations,
        unread_messages: unreadMessages,
        sent_messages: sentMessages,
        received_messages: receivedMessages
      }
    });
  } catch (error: any) {
    logger.error('Error getting conversation stats:', error);
    res.status(500).json({ error: error.message });
  }
};

// Delete conversation
export const deleteConversation = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { conversationId } = req.params;
    const currentUserId = req.user!.id;

    // Verify user is part of conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(conversationId),
        OR: [
          { user1_id: currentUserId },
          { user2_id: currentUserId }
        ]
      }
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // Delete all messages in conversation first
    await prisma.message.deleteMany({
      where: {
        conversation_id: parseInt(conversationId)
      }
    });

    // Delete conversation
    await prisma.conversation.delete({
      where: { id: parseInt(conversationId) }
    });

    res.json({
      success: true,
      message: 'Conversation deleted successfully'
    });
  } catch (error: any) {
    logger.error('Error deleting conversation:', error);
    res.status(500).json({ error: error.message });
  }
};

// Leave conversation (same as delete for 1-on-1 conversations)
export const leaveConversation = async (req: AuthRequest, res: Response) => {
  return deleteConversation(req, res);
};

// Send typing indicator (placeholder for future implementation)
export const sendTypingIndicator = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { conversationId } = req.params;
    const { isTyping } = req.body;
    const currentUserId = req.user!.id;

    // Verify user is part of conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: parseInt(conversationId),
        OR: [
          { user1_id: currentUserId },
          { user2_id: currentUserId }
        ]
      }
    });

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    // TODO: Implement real-time typing indicators
    res.json({
      success: true,
      message: 'Typing indicator feature not yet implemented'
    });
  } catch (error: any) {
    logger.error('Error sending typing indicator:', error);
    res.status(500).json({ error: error.message });
  }
};
