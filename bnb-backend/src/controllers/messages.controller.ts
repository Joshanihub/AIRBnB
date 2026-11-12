import { Response } from 'express';
import messagesService from '../services/messages.service.js';
import { prisma } from '../services/prisma.service.js';
import logger from '../utils/logger.js';
import { AuthRequest } from '../middleware/auth.middleware.js';

/**
 * Send a message to another user
 */
export async function sendMessage(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { recipient_id, content } = req.body;

    if (!recipient_id || !content) {
      res.status(400).json({ error: 'recipient_id and content are required' });
      return;
    }

    const message = await messagesService.sendMessage(userId, {
      recipient_id,
      content,
    });

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error: any) {
    logger.error('Error in sendMessage:', error);

    if (
      error.message.includes('not found') ||
      error.message.includes('not exist')
    ) {
      res.status(404).json({ error: error.message });
    } else if (
      error.message.includes('Cannot send') ||
      error.message.includes('empty') ||
      error.message.includes('under')
    ) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Failed to send message' });
    }
  }
}

/**
 * Get all conversations for the current user
 */
export async function getConversations(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const conversations = await messagesService.getUserConversations(userId);

    res.status(200).json({
      success: true,
      conversations,
      total: conversations.length,
    });
  } catch (error: any) {
    logger.error('Error in getConversations:', error);
    res.status(500).json({ error: 'Failed to fetch conversations' });
  }
}

/**
 * Get messages in a specific conversation
 */
export async function getConversationMessages(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { conversationId } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    if (!conversationId) {
      res.status(400).json({ error: 'conversationId is required' });
      return;
    }

    const result = await messagesService.getConversationMessages(
      userId,
      conversationId,
      limit,
      offset
    );

    res.status(200).json({
      success: true,
      messages: result.messages,
      total: result.total,
      limit,
      offset,
    });
  } catch (error: any) {
    logger.error('Error in getConversationMessages:', error);
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
}

/**
 * Mark messages as read in a conversation
 */
export async function markAsRead(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { conversationId } = req.params;

    if (!conversationId) {
      res.status(400).json({ error: 'conversationId is required' });
      return;
    }

    await messagesService.markAsRead(userId, conversationId);

    res.status(200).json({
      success: true,
      message: 'Messages marked as read',
    });
  } catch (error: any) {
    logger.error('Error in markAsRead:', error);
    res.status(500).json({ error: 'Failed to mark messages as read' });
  }
}

/**
 * Delete a message
 */
export async function deleteMessage(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { messageId } = req.params;

    if (!messageId) {
      res.status(400).json({ error: 'messageId is required' });
      return;
    }

    await messagesService.deleteMessage(messageId, userId);

    res.status(200).json({
      success: true,
      message: 'Message deleted',
    });
  } catch (error: any) {
    logger.error('Error in deleteMessage:', error);

    if (error.message.includes('not found')) {
      res.status(404).json({ error: error.message });
    } else if (error.message.includes('only delete')) {
      res.status(403).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Failed to delete message' });
    }
  }
}

/**
 * Get unread message count
 */
export async function getUnreadCount(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const count = await messagesService.getUnreadCount(userId);

    res.status(200).json({
      success: true,
      unread_count: count,
    });
  } catch (error: any) {
    logger.error('Error in getUnreadCount:', error);
    res.status(500).json({ error: 'Failed to fetch unread count' });
  }
}

/**
 * Search messages in a conversation
 */
export async function searchMessages(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { conversationId } = req.params;
    const { query } = req.query;

    if (!conversationId || !query) {
      res.status(400).json({
        error: 'conversationId and query are required',
      });
      return;
    }

    const messages = await messagesService.searchMessages(
      userId,
      conversationId,
      query as string
    );

    res.status(200).json({
      success: true,
      messages,
      total: messages.length,
    });
  } catch (error: any) {
    logger.error('Error in searchMessages:', error);

    if (error.message.includes('empty')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Failed to search messages' });
    }
  }
}

/**
 * Get message by ID
 */
export async function getMessageById(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const { messageId } = req.params;

    if (!messageId) {
      res.status(400).json({ error: 'messageId is required' });
      return;
    }

    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Fetch message via prisma directly
    const message = await prisma.messages.findUnique({
      where: { id: messageId },
      select: {
        id: true,
        conversation_id: true,
        sender_id: true,
        content: true,
        is_read: true,
        created_at: true
      }
    });

    if (!message) {
      res.status(404).json({ error: 'Message not found' });
      return;
    }

    res.status(200).json({
      success: true,
      message,
    });
  } catch (error: any) {
    logger.error('Error in getMessageById:', error);
    res.status(500).json({ error: 'Failed to fetch message' });
  }
}

/**
 * Block a user
 */
export async function blockUser(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { blockedUserId } = req.body;

    if (!blockedUserId) {
      res.status(400).json({ error: 'blockedUserId is required' });
      return;
    }

    await messagesService.blockUser(userId, blockedUserId);

    res.status(200).json({
      success: true,
      message: 'User blocked',
    });
  } catch (error: any) {
    logger.error('Error in blockUser:', error);

    if (error.message.includes('Cannot block')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Failed to block user' });
    }
  }
}

/**
 * Unblock a user
 */
export async function unblockUser(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { unblockedUserId } = req.body;

    if (!unblockedUserId) {
      res.status(400).json({ error: 'unblockedUserId is required' });
      return;
    }

    await messagesService.unblockUser(userId, unblockedUserId);

    res.status(200).json({
      success: true,
      message: 'User unblocked',
    });
  } catch (error: any) {
    logger.error('Error in unblockUser:', error);
    res.status(500).json({ error: 'Failed to unblock user' });
  }
}

/**
 * Get blocked users
 */
export async function getBlockedUsers(
  req: AuthRequest,
  res: Response
): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const blockedUsers = await messagesService.getBlockedUsers(userId);

    res.status(200).json({
      success: true,
      blocked_users: blockedUsers,
      total: blockedUsers.length,
    });
  } catch (error: any) {
    logger.error('Error in getBlockedUsers:', error);
    res.status(500).json({ error: 'Failed to fetch blocked users' });
  }
}
