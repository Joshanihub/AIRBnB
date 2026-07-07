import supabaseAdmin from '../config/supabase.js';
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
      const { data: existing, error: findError } = await supabaseAdmin
        .from('conversations')
        .select('*')
        .eq('participant_one_id', p1)
        .eq('participant_two_id', p2)
        .single();

      if (existing && !findError) return existing;

      // Create a new conversation
      const insertData: any = {
        participant_one_id: p1,
        participant_two_id: p2,
        last_message_at: new Date().toISOString(),
      };
      if (bookingId) insertData.booking_id = bookingId;

      const { data: created, error: createError } = await supabaseAdmin
        .from('conversations')
        .insert(insertData)
        .select('*')
        .single();

      if (createError) throw createError;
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
      const { data: recipient, error: recipientError } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('id', input.recipient_id)
        .single();

      if (recipientError || !recipient) {
        throw new Error('Recipient not found');
      }

      // Get or create conversation
      const conversation = await this.getOrCreateConversation(senderId, input.recipient_id, input.booking_id);

      // Insert message
      const { data: message, error } = await supabaseAdmin
        .from('messages')
        .insert({
          conversation_id: conversation.id,
          sender_id: senderId,
          content: input.content.trim(),
          is_read: false,
        })
        .select('*')
        .single();

      if (error) {
        logger.error('Failed to send message', error);
        throw new Error('Failed to send message');
      }

      // Update last_message_at on conversation
      await supabaseAdmin
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversation.id);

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
      const { data: conversations, error } = await supabaseAdmin
        .from('conversations')
        .select(`
          id, booking_id, last_message_at, created_at,
          participant_one:profiles!participant_one_id(id, full_name, avatar_url, role),
          participant_two:profiles!participant_two_id(id, full_name, avatar_url, role)
        `)
        .or(`participant_one_id.eq.${userId},participant_two_id.eq.${userId}`)
        .order('last_message_at', { ascending: false });

      if (error) {
        logger.error('Failed to fetch conversations', error);
        throw new Error('Failed to fetch conversations');
      }

      // For each conversation, get unread count and latest message
      const enriched = await Promise.all(
        (conversations || []).map(async (conv: any) => {
          const otherUser =
            conv.participant_one?.id === userId ? conv.participant_two : conv.participant_one;

          // Get unread count (messages sent TO this user)
          const { count: unreadCount } = await supabaseAdmin
            .from('messages')
            .select('id', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .eq('is_read', false)
            .neq('sender_id', userId);

          // Get last message
          const { data: lastMsg } = await supabaseAdmin
            .from('messages')
            .select('content, sender_id, created_at')
            .eq('conversation_id', conv.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          return {
            id: conv.id,
            booking_id: conv.booking_id,
            last_message_at: conv.last_message_at,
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
    userId: string,
    conversationId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ messages: any[]; total: number }> {
    try {
      // Verify user is a participant
      const { data: conv, error: convError } = await supabaseAdmin
        .from('conversations')
        .select('id, participant_one_id, participant_two_id')
        .eq('id', conversationId)
        .single();

      if (convError || !conv) throw new Error('Conversation not found');
      if (conv.participant_one_id !== userId && conv.participant_two_id !== userId) {
        throw new Error('Unauthorized to view this conversation');
      }

      // Get total count
      const { count } = await supabaseAdmin
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .eq('conversation_id', conversationId);

      // Get messages
      const { data: messages, error } = await supabaseAdmin
        .from('messages')
        .select(`
          id, conversation_id, sender_id, content, is_read, created_at,
          sender:profiles!sender_id(id, full_name, avatar_url)
        `)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) {
        logger.error('Failed to fetch messages', error);
        throw new Error('Failed to fetch messages');
      }

      // Mark messages sent by other party as read
      await supabaseAdmin
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .eq('is_read', false)
        .neq('sender_id', userId);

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
   * Mark messages in a conversation as read
   */
  async markAsRead(userId: string, conversationId: string): Promise<void> {
    try {
      const { error } = await supabaseAdmin
        .from('messages')
        .update({ is_read: true })
        .eq('conversation_id', conversationId)
        .neq('sender_id', userId);

      if (error) {
        logger.error('Failed to mark messages as read', error);
        throw new Error('Failed to mark messages as read');
      }

      logger.info(`Messages marked as read for user ${userId} in conversation ${conversationId}`);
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
      // Get all conversations the user is part of
      const { data: convs } = await supabaseAdmin
        .from('conversations')
        .select('id')
        .or(`participant_one_id.eq.${userId},participant_two_id.eq.${userId}`);

      if (!convs || convs.length === 0) return 0;

      const convIds = convs.map((c: any) => c.id);

      const { count, error } = await supabaseAdmin
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .in('conversation_id', convIds)
        .eq('is_read', false)
        .neq('sender_id', userId);

      if (error) {
        logger.error('Failed to fetch unread count', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      logger.error('Error in getUnreadCount:', error);
      return 0;
    }
  }

  /**
   * Search messages in a conversation
   */
  async searchMessages(userId: string, conversationId: string, query: string): Promise<any[]> {
    try {
      if (!query || query.trim().length === 0) {
        throw new Error('Search query cannot be empty');
      }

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
   * Block a user
   */
  async blockUser(userId: string, blockedUserId: string): Promise<void> {
    try {
      if (userId === blockedUserId) {
        throw new Error('Cannot block yourself');
      }

      const { error } = await supabaseAdmin
        .from('blocked_users')
        .upsert(
          { blocker_id: userId, blocked_id: blockedUserId },
          { onConflict: 'blocker_id,blocked_id' }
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
        .eq('blocker_id', userId)
        .eq('blocked_id', unblockedUserId);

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
        .select('blocked_id, blocked:profiles!blocked_id(id, full_name, avatar_url)')
        .eq('blocker_id', userId);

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
