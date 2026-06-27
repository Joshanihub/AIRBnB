import { supabaseAdmin } from '../config/supabase.js';
import logger from '../utils/logger.js';

interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  conversation_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

interface Conversation {
  id: string;
  user_1_id: string;
  user_2_id: string;
  last_message: string | null;
  last_message_at: string | null;
  unread_count: number;
  other_user?: any;
}

interface MessageInput {
  recipient_id: string;
  content: string;
}

/**
 * MessagesService handles all messaging and conversation operations
 */
class MessagesService {
  /**
   * Generate conversation ID from two user IDs (order-independent)
   */
  private generateConversationId(userId1: string, userId2: string): string {
    const ids = [userId1, userId2].sort();
    return `${ids[0]}-${ids[1]}`;
  }

  /**
   * Send a message to another user
   */
  async sendMessage(
    senderId: string,
    input: MessageInput
  ): Promise<Message> {
    try {
      // Validate input
      if (!input.content || input.content.trim().length === 0) {
        throw new Error('Message content cannot be empty');
      }

      if (input.content.length > 5000) {
        throw new Error('Message content must be under 5000 characters');
      }

      // Prevent self-messaging
      if (senderId === input.recipient_id) {
        throw new Error('Cannot send messages to yourself');
      }

      // Verify both users exist
      const [senderExists, recipientExists] = await Promise.all([
        supabaseAdmin
          .from('users')
          .select('id')
          .eq('id', senderId)
          .single(),
        supabaseAdmin
          .from('users')
          .select('id')
          .eq('id', input.recipient_id)
          .single(),
      ]);

      if (senderExists.error || !senderExists.data) {
        throw new Error('Sender not found');
      }

      if (recipientExists.error || !recipientExists.data) {
        throw new Error('Recipient not found');
      }

      // Generate conversation ID
      const conversationId = this.generateConversationId(
        senderId,
        input.recipient_id
      );

      // Insert message
      const { data: message, error } = await supabaseAdmin
        .from('messages')
        .insert({
          sender_id: senderId,
          recipient_id: input.recipient_id,
          conversation_id: conversationId,
          content: input.content.trim(),
          is_read: false,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) {
        logger.error('Failed to send message', error);
        throw new Error('Failed to send message');
      }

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
  async getUserConversations(userId: string): Promise<Conversation[]> {
    try {
      // Get all unique conversations for the user
      const { data: messages, error } = await supabaseAdmin
        .from('messages')
        .select(
          `
          conversation_id,
          sender_id,
          recipient_id,
          content,
          created_at
        `
        )
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Failed to fetch conversations', error);
        throw new Error('Failed to fetch conversations');
      }

      // Group by conversation and get latest message
      const conversationMap = new Map<string, any>();

      for (const msg of messages || []) {
        const convId = msg.conversation_id;

        if (!conversationMap.has(convId)) {
          // Determine the other user
          const otherUserId =
            msg.sender_id === userId ? msg.recipient_id : msg.sender_id;

          conversationMap.set(convId, {
            id: convId,
            user_1_id: [userId, otherUserId].sort()[0],
            user_2_id: [userId, otherUserId].sort()[1],
            last_message: msg.content,
            last_message_at: msg.created_at,
            other_user_id: otherUserId,
            unread_count: 0,
          });
        }
      }

      // Count unread messages for each conversation
      for (const [convId, conv] of conversationMap) {
        const { data: unreadCount } = await supabaseAdmin
          .from('messages')
          .select('id', { count: 'exact', head: true })
          .eq('conversation_id', convId)
          .eq('recipient_id', userId)
          .eq('is_read', false);

        conv.unread_count = unreadCount || 0;

        // Fetch other user details
        const { data: otherUser } = await supabaseAdmin
          .from('users')
          .select('id, name, avatar_url, role')
          .eq('id', conv.other_user_id)
          .single();

        conv.other_user = otherUser;
      }

      const conversations = Array.from(conversationMap.values()).sort(
        (a, b) =>
          new Date(b.last_message_at).getTime() -
          new Date(a.last_message_at).getTime()
      );

      return conversations;
    } catch (error) {
      logger.error('Error in getUserConversations:', error);
      throw error;
    }
  }

  /**
   * Get messages in a specific conversation
   */
  async getConversationMessages(
    userId: string,
    otherUserId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ messages: Message[]; total: number }> {
    try {
      const conversationId = this.generateConversationId(userId, otherUserId);

      // Get total count
      const { count } = await supabaseAdmin
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('conversation_id', conversationId);

      // Get messages
      const { data: messages, error } = await supabaseAdmin
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        logger.error('Failed to fetch messages', error);
        throw new Error('Failed to fetch messages');
      }

      // Mark as read
      await supabaseAdmin
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .eq('recipient_id', userId);

      return {
        messages: (messages || []).reverse(),
        total: count || 0,
      };
    } catch (error) {
      logger.error('Error in getConversationMessages:', error);
      throw error;
    }
  }

  /**
   * Mark messages as read
   */
  async markAsRead(userId: string, conversationId: string): Promise<void> {
    try {
      const { error } = await supabaseAdmin
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .eq('recipient_id', userId);

      if (error) {
        logger.error('Failed to mark messages as read', error);
        throw new Error('Failed to mark messages as read');
      }

      logger.info(`Messages marked as read for user ${userId}`);
    } catch (error) {
      logger.error('Error in markAsRead:', error);
      throw error;
    }
  }

  /**
   * Delete a message (soft delete)
   */
  async deleteMessage(messageId: string, userId: string): Promise<void> {
    try {
      // Verify message belongs to user (sender)
      const { data: message, error: fetchError } = await supabaseAdmin
        .from('messages')
        .select('sender_id')
        .eq('id', messageId)
        .single();

      if (fetchError || !message) {
        throw new Error('Message not found');
      }

      if (message.sender_id !== userId) {
        throw new Error('You can only delete your own messages');
      }

      // Soft delete by clearing content
      const { error } = await supabaseAdmin
        .from('messages')
        .update({ content: '[deleted]' })
        .eq('id', messageId);

      if (error) {
        logger.error('Failed to delete message', error);
        throw new Error('Failed to delete message');
      }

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
      const { count, error } = await supabaseAdmin
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('recipient_id', userId)
        .eq('is_read', false);

      if (error) {
        logger.error('Failed to fetch unread count', error);
        throw new Error('Failed to fetch unread count');
      }

      return count || 0;
    } catch (error) {
      logger.error('Error in getUnreadCount:', error);
      throw error;
    }
  }

  /**
   * Search messages in a conversation
   */
  async searchMessages(
    userId: string,
    otherUserId: string,
    query: string
  ): Promise<Message[]> {
    try {
      if (!query || query.trim().length === 0) {
        throw new Error('Search query cannot be empty');
      }

      const conversationId = this.generateConversationId(userId, otherUserId);

      const { data: messages, error } = await supabaseAdmin
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .ilike('content', `%${query}%`)
        .order('created_at', { ascending: false });

      if (error) {
        logger.error('Failed to search messages', error);
        throw new Error('Failed to search messages');
      }

      return messages || [];
    } catch (error) {
      logger.error('Error in searchMessages:', error);
      throw error;
    }
  }

  /**
   * Get message by ID
   */
  async getMessageById(messageId: string): Promise<Message> {
    try {
      const { data: message, error } = await supabaseAdmin
        .from('messages')
        .select('*')
        .eq('id', messageId)
        .single();

      if (error || !message) {
        throw new Error('Message not found');
      }

      return message;
    } catch (error) {
      logger.error('Error in getMessageById:', error);
      throw error;
    }
  }

  /**
   * Block a user from sending messages
   */
  async blockUser(userId: string, blockedUserId: string): Promise<void> {
    try {
      // Prevent self-block
      if (userId === blockedUserId) {
        throw new Error('Cannot block yourself');
      }

      const { error } = await supabaseAdmin
        .from('blocked_users')
        .upsert(
          {
            user_id: userId,
            blocked_user_id: blockedUserId,
          },
          { onConflict: 'user_id,blocked_user_id' }
        );

      if (error) {
        logger.error('Failed to block user', error);
        throw new Error('Failed to block user');
      }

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
      const { error } = await supabaseAdmin
        .from('blocked_users')
        .delete()
        .eq('user_id', userId)
        .eq('blocked_user_id', unblockedUserId);

      if (error) {
        logger.error('Failed to unblock user', error);
        throw new Error('Failed to unblock user');
      }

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
      const { data: blockedUsers, error } = await supabaseAdmin
        .from('blocked_users')
        .select('blocked_user_id, users(id, name, avatar_url)')
        .eq('user_id', userId);

      if (error) {
        logger.error('Failed to fetch blocked users', error);
        throw new Error('Failed to fetch blocked users');
      }

      return blockedUsers || [];
    } catch (error) {
      logger.error('Error in getBlockedUsers:', error);
      throw error;
    }
  }
}

export default new MessagesService();
