import { prisma } from './prisma.service.js';
import logger from '../utils/logger.js';

interface MessageInput {
  recipient_id: string;
  content: string;
  booking_id?: string;
}

class MessagesService {
  /**
   * Get or create a conversation between two users
   */
  async getOrCreateConversation(userId: string, otherUserId: string, bookingId?: string): Promise<any> {
    try {
      // Participants are stored sorted so the pair is unique
      const [p1, p2] = [userId, otherUserId].sort();

      // Try to find existing conversation
      const existing = await prisma.conversation.findUnique({
        where: {
          participantOneId_participantTwoId: {
            participantOneId: p1,
            participantTwoId: p2,
          },
        },
      });

      if (existing) return existing;

      // Create a new conversation
      const created = await prisma.conversation.create({
        data: {
          participantOneId: p1,
          participantTwoId: p2,
          lastMessageAt: new Date(),
          booking_id: bookingId || null,
        },
      });

      return created;
    } catch (err) {
      logger.error(`getOrCreateConversation failed: ${err}`);
      throw err;
    }
  }

  /**
   * Send a message to another user
   */
  async sendMessage(senderId: string, input: MessageInput): Promise<any> {
    try {
      if (!input.content || input.content.trim().length === 0) {
        throw new Error('Message content cannot be empty');
      }

      if (input.content.length > 5000) {
        throw new Error('Message content must be under 5000 characters');
      }

      if (senderId === input.recipient_id) {
        throw new Error('Cannot send messages to yourself');
      }

      // Verify recipient exists
      const recipient = await prisma.users.findUnique({
        where: { id: input.recipient_id },
        select: { id: true },
      });

      if (!recipient) {
        throw new Error('Recipient not found');
      }

      // Get or create conversation
      const conversation = await this.getOrCreateConversation(senderId, input.recipient_id, input.booking_id);

      // Insert message
      const message = await prisma.messages.create({
        data: {
          conversation_id: conversation.id,
          senderId,
          receiverId: input.recipient_id,
          content: input.content.trim(),
          isRead: false,
        },
      });

      // Update last_message_at on conversation
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: new Date() },
      });

      logger.info(`Message sent from user ${senderId} to ${input.recipient_id}`);
      return message;
    } catch (error) {
      logger.error('Error in sendMessage:', error);
      throw error;
    }
  }

  /**
   * Get all conversations for a user
   */
  async getUserConversations(userId: string): Promise<any[]> {
    try {
      const conversations = await prisma.conversation.findMany({
        where: {
          OR: [
            { participantOneId: userId },
            { participantTwoId: userId },
          ],
        },
        include: {
          participantOne: {
            select: {
              id: true,
              name: true,
              avatar: true,
              role: true,
            },
          },
          participantTwo: {
            select: {
              id: true,
              name: true,
              avatar: true,
              role: true,
            },
          },
        },
        orderBy: { lastMessageAt: 'desc' },
      });

      // For each conversation, get unread count and latest message
      const enriched = await Promise.all(
        conversations.map(async (conv) => {
          const otherUser =
            conv.participantOne.id === userId ? conv.participantTwo : conv.participantOne;

          // Get unread count (messages sent TO this user)
          const unreadCount = await prisma.messages.count({
            where: {
              conversation_id: conv.id,
              isRead: false,
              senderId: { not: userId },
            },
          });

          // Get last message
          const lastMsg = await prisma.messages.findFirst({
            where: { conversation_id: conv.id },
            select: {
              content: true,
              senderId: true,
              created_at: true,
            },
            orderBy: { created_at: 'desc' },
          });

          return {
            id: conv.id,
            booking_id: conv.booking_id,
            last_message_at: conv.lastMessageAt,
            other_user: otherUser,
            last_message: lastMsg?.content || null,
            unread_count: unreadCount || 0,
          };
        })
      );

      return enriched;
    } catch (error) {
      logger.error('Error in getUserConversations:', error);
      throw error;
    }
  }

  /**
   * Get messages in a specific conversation
   */
  async getConversationMessages(
    user_id: string,
    conversation_id: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ messages: any[]; total: number }> {
    try {
      // Verify user is a participant
      const conv = await prisma.conversation.findUnique({
        where: { id: conversationId },
        select: {
          id: true,
          participantOneId: true,
          participantTwoId: true,
        },
      });

      if (!conv) throw new Error('Conversation not found');
      if (conv.participantOneId !== userId && conv.participantTwoId !== userId) {
        throw new Error('Unauthorized to view this conversation');
      }

      // Get total count
      const total = await prisma.messages.count({
        where: { conversationId },
      });

      // Get messages
      const messages = await prisma.messages.findMany({
        where: { conversationId },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
        orderBy: { created_at: 'desc' },
        skip: offset,
        take: limit,
      });

      // Mark messages sent by other party as read
      await prisma.messages.updateMany({
        where: {
          conversationId,
          isRead: false,
          senderId: { not: userId },
        },
        data: { isRead: true },
      });

      return {
        messages: messages.reverse(),
        total: total || 0,
      };
    } catch (error) {
      logger.error('Error in getConversationMessages:', error);
      throw error;
    }
  }

  /**
   * Mark messages in a conversation as read
   */
  async markAsRead(userId: string, conversation_id: string): Promise<void> {
    try {
      await prisma.messages.updateMany({
        where: {
          conversationId,
          senderId: { not: userId },
        },
        data: { isRead: true },
      });

      logger.info(`Messages marked as read for user ${userId} in conversation ${conversationId}`);
    } catch (error) {
      logger.error('Error in markAsRead:', error);
      throw error;
    }
  }

  /**
   * Delete a message (soft delete)
   */
  async deleteMessage(messageId: string, user_id: string): Promise<void> {
    try {
      const message = await prisma.messages.findUnique({
        where: { id: messageId },
        select: { senderId: true },
      });

      if (!message) {
        throw new Error('Message not found');
      }

      if (message.senderId !== userId) {
        throw new Error('You can only delete your own messages');
      }

      await prisma.messages.update({
        where: { id: messageId },
        data: { content: '[deleted]' },
      });

      logger.info(`Message ${messageId} deleted by user ${userId}`);
    } catch (error) {
      logger.error('Error in deleteMessage:', error);
      throw error;
    }
  }

  /**
   * Get unread message count for user
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      // Get all conversations the user is part of
      const convs = await prisma.conversation.findMany({
        where: {
          OR: [
            { participantOneId: userId },
            { participantTwoId: userId },
          ],
        },
        select: { id: true },
      });

      if (!convs || convs.length === 0) return 0;

      const convIds = convs.map((c) => c.id);

      const count = await prisma.messages.count({
        where: {
          conversation_id: { in: convIds },
          isRead: false,
          senderId: { not: userId },
        },
      });

      return count || 0;
    } catch (error) {
      logger.error('Error in getUnreadCount:', error);
      return 0;
    }
  }

  /**
   * Search messages in a conversation
   */
  async searchMessages(userId: string, conversation_id: string, query: string): Promise<any[]> {
    try {
      if (!query || query.trim().length === 0) {
        throw new Error('Search query cannot be empty');
      }

      const messages = await prisma.messages.findMany({
        where: {
          conversationId,
          content: {
            contains: query,
            mode: 'insensitive',
          },
        },
        orderBy: { created_at: 'desc' },
      });

      return messages || [];
    } catch (error) {
      logger.error('Error in searchMessages:', error);
      throw error;
    }
  }

  /**
   * Block a user
   */
  async blockUser(userId: string, blockedUserId: string): Promise<void> {
    try {
      if (userId === blockedUserId) {
        throw new Error('Cannot block yourself');
      }

      await prisma.blockedUser.upsert({
        where: {
          blockerId_blockedId: {
            blockerId: userId,
            blockedId: blockedUserId,
          },
        },
        create: {
          blockerId: userId,
          blockedId: blockedUserId,
        },
        update: {},
      });

      logger.info(`User ${userId} blocked user ${blockedUserId}`);
    } catch (error) {
      logger.error('Error in blockUser:', error);
      throw error;
    }
  }

  /**
   * Unblock a user
   */
  async unblockUser(userId: string, unblockedUserId: string): Promise<void> {
    try {
      await prisma.blockedUser.delete({
        where: {
          blockerId_blockedId: {
            blockerId: userId,
            blockedId: unblockedUserId,
          },
        },
      });

      logger.info(`User ${userId} unblocked user ${unblockedUserId}`);
    } catch (error) {
      logger.error('Error in unblockUser:', error);
      throw error;
    }
  }

  /**
   * Get blocked users list
   */
  async getBlockedUsers(userId: string): Promise<any[]> {
    try {
      const blockedUsers = await prisma.blockedUser.findMany({
        where: { blockerId: userId },
        include: {
          blocked: {
            select: {
              id: true,
              name: true,
              avatar: true,
            },
          },
        },
      });

      return blockedUsers || [];
    } catch (error) {
      logger.error('Error in getBlockedUsers:', error);
      throw error;
    }
  }
}

export default new MessagesService();
