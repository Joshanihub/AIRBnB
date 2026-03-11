"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: Date;
  type: 'text' | 'image' | 'file' | 'location' | 'system';
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';
  attachments?: {
    type: 'image' | 'file';
    url: string;
    name: string;
    size: number;
  }[];
  metadata?: {
    bookingId?: string;
    propertyTitle?: string;
    location?: { lat: number; lng: number; address: string };
  };
  replyTo?: string;
  reactions?: {
    emoji: string;
    userId: string;
    timestamp: Date;
  }[];
}

interface Conversation {
  id: string;
  participants: {
    id: string;
    name: string;
    avatar: string;
    role: 'guest' | 'host' | 'admin' | 'support';
    isOnline: boolean;
    lastSeen?: Date;
    typing: boolean;
  }[];
  lastMessage: Message;
  unreadCount: number;
  isArchived: boolean;
  isPinned: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  metadata?: {
    propertyId?: string;
    propertyTitle?: string;
    bookingId?: string;
    type: 'booking' | 'general' | 'support' | 'dispute';
  };
}

interface TypingIndicator {
  conversationId: string;
  userId: string;
  userName: string;
  timestamp: Date;
}

interface RealtimeMessagingConfig {
  userId: string;
  reconnectAttempts: number;
  reconnectDelay: number;
  heartbeatInterval: number;
  messageRetention: number; // days
}

export const useRealTimeMessaging = (config: RealtimeMessagingConfig) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [typingIndicators, setTypingIndicators] = useState<TypingIndicator[]>([]);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartbeatIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const typingTimeoutRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const connectRef = useRef<(() => void) | null>(null);

  // WebSocket connection
  const connect = useCallback(() => {
    if (isConnecting || wsRef.current?.readyState === WebSocket.OPEN) return;

    setIsConnecting(true);
    setConnectionError(null);

    try {
      // In production, this would be your actual WebSocket URL
      const wsUrl = `${process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8080'}/messaging?userId=${config.userId}`;
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        setIsConnecting(false);
        setConnectionError(null);
        
        // Start heartbeat
        heartbeatIntervalRef.current = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'heartbeat' }));
          }
        }, config.heartbeatInterval);
        
        // Request initial data
        ws.send(JSON.stringify({
          type: 'initial_sync',
          userId: config.userId
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          // Handle message inline to avoid forward reference
          switch (data.type) {
            case 'conversations':
              setConversations(data.conversations);
              break;
            case 'messages':
              setMessages(prev => ({
                ...prev,
                [data.conversationId]: data.messages
              }));
              break;
            case 'new_message':
              setMessages(prev => ({
                ...prev,
                [data.message.conversationId]: [
                  ...(prev[data.message.conversationId] || []),
                  data.message
                ]
              }));
              setConversations(prev => prev.map(conv => 
                conv.id === data.message.conversationId
                  ? { ...conv, lastMessage: data.message, updatedAt: new Date() }
                  : conv
              ));
              if (data.message.senderId !== config.userId) {
                setUnreadCounts(prev => ({
                  ...prev,
                  [data.message.conversationId]: (prev[data.message.conversationId] || 0) + 1
                }));
              }
              break;
            case 'error':
              console.error('Server error:', data.message);
              setConnectionError(data.message);
              break;
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);
        setIsConnecting(false);
        
        // Attempt reconnection - use ref to avoid circular dependency
        if (event.code !== 1000) { // Not a normal closure
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log('Attempting to reconnect...');
            connectRef.current?.();
          }, config.reconnectDelay);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnectionError('Connection error');
        setIsConnecting(false);
        setIsConnected(false);
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Error creating WebSocket connection:', error);
      setConnectionError('Failed to connect');
      setIsConnecting(false);
    }
  }, [config, isConnecting]);

  // Store the connect function in a ref to avoid circular dependencies
  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  const scheduleReconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    reconnectTimeoutRef.current = setTimeout(() => {
      console.log('Attempting to reconnect...');
      connect();
    }, config.reconnectDelay);
  }, [connect, config.reconnectDelay]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current);
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'User disconnected');
      wsRef.current = null;
    }
    
    setIsConnected(false);
    setIsConnecting(false);
  }, []);

  const handleWebSocketMessage = useCallback((data: any) => {
    switch (data.type) {
      case 'conversations':
        setConversations(data.conversations);
        break;
        
      case 'messages':
        setMessages(prev => ({
          ...prev,
          [data.conversationId]: data.messages
        }));
        break;
        
      case 'new_message':
        setMessages(prev => ({
          ...prev,
          [data.message.conversationId]: [
            ...(prev[data.message.conversationId] || []),
            data.message
          ]
        }));
        
        // Update conversation last message
        setConversations(prev => prev.map(conv => 
          conv.id === data.message.conversationId
            ? { ...conv, lastMessage: data.message, updatedAt: new Date() }
            : conv
        ));
        
        // Update unread count
        if (data.message.senderId !== config.userId) {
          setUnreadCounts(prev => ({
            ...prev,
            [data.message.conversationId]: (prev[data.message.conversationId] || 0) + 1
          }));
        }
        break;
        
      case 'message_status':
        setMessages(prev => ({
          ...prev,
          [data.conversationId]: (prev[data.conversationId] || []).map(msg => 
            msg.id === data.messageId 
              ? { ...msg, status: data.status }
              : msg
          )
        }));
        break;
        
      case 'typing':
        setTypingIndicators(prev => {
          const filtered = prev.filter(t => 
            !(t.conversationId === data.conversationId && t.userId === data.userId)
          );
          
          if (data.isTyping) {
            return [...filtered, {
              conversationId: data.conversationId,
              userId: data.userId,
              userName: data.userName,
              timestamp: new Date()
            }];
          }
          
          return filtered;
        });
        break;
        
      case 'conversation_updated':
        setConversations(prev => prev.map(conv => 
          conv.id === data.conversation.id ? data.conversation : conv
        ));
        break;
        
      case 'unread_counts':
        setUnreadCounts(data.counts);
        break;
        
      case 'reaction_added':
        setMessages(prev => ({
          ...prev,
          [data.conversationId]: (prev[data.conversationId] || []).map(msg => 
            msg.id === data.messageId 
              ? { 
                  ...msg, 
                  reactions: [...(msg.reactions || []), {
                    emoji: data.emoji,
                    userId: data.userId,
                    timestamp: new Date()
                  }]
                }
              : msg
          )
        }));
        break;
        
      case 'error':
        console.error('Server error:', data.message);
        setConnectionError(data.message);
        break;
    }
  }, [config.userId]);

  // Send message
  const sendMessage = useCallback((
    conversationId: string,
    content: string,
    type: Message['type'] = 'text',
    attachments?: Message['attachments'],
    metadata?: Message['metadata'],
    replyTo?: string
  ) => {
    if (!isConnected || !wsRef.current) {
      console.error('WebSocket not connected');
      return;
    }

    const message: Message = {
      id: `msg_${crypto.randomUUID().slice(0, 8)}_${Date.now()}`,
      conversationId,
      senderId: config.userId,
      senderName: 'Current User', // Would come from user context
      senderAvatar: '/api/placeholder/40/40', // Would come from user context
      content,
      type,
      timestamp: new Date(),
      status: 'sending',
      attachments,
      metadata,
      replyTo
    };

    // Add message optimistically
    setMessages(prev => ({
      ...prev,
      [conversationId]: [...(prev[conversationId] || []), message]
    }));

    // Send to server
    wsRef.current.send(JSON.stringify({
      type: 'send_message',
      message
    }));

    return message;
  }, [isConnected, config.userId]);

  // Send typing indicator
  const sendTypingIndicator = useCallback((conversationId: string, isTyping: boolean) => {
    if (!isConnected || !wsRef.current) return;

    // Clear existing timeout
    if (typingTimeoutRef.current[conversationId]) {
      clearTimeout(typingTimeoutRef.current[conversationId]);
    }

    if (isTyping) {
      // Send typing start
      wsRef.current.send(JSON.stringify({
        type: 'typing',
        conversationId,
        isTyping: true
      }));

      // Auto-stop typing after 3 seconds
      typingTimeoutRef.current[conversationId] = setTimeout(() => {
        wsRef.current?.send(JSON.stringify({
          type: 'typing',
          conversationId,
          isTyping: false
        }));
      }, 3000);
    } else {
      // Send typing stop immediately
      wsRef.current.send(JSON.stringify({
        type: 'typing',
        conversationId,
        isTyping: false
      }));
    }
  }, [isConnected]);

  // Mark messages as read
  const markAsRead = useCallback((conversationId: string, messageIds?: string[]) => {
    if (!isConnected || !wsRef.current) return;

    wsRef.current.send(JSON.stringify({
      type: 'mark_read',
      conversationId,
      messageIds
    }));

    // Update local state optimistically
    if (messageIds) {
      setMessages(prev => ({
        ...prev,
        [conversationId]: (prev[conversationId] || []).map(msg => 
          messageIds.includes(msg.id) ? { ...msg, status: 'read' } : msg
        )
      }));
    } else {
      // Mark all messages in conversation as read
      setMessages(prev => ({
        ...prev,
        [conversationId]: (prev[conversationId] || []).map(msg => 
          ({ ...msg, status: 'read' })
        )
      }));
    }

    // Clear unread count
    setUnreadCounts(prev => ({
      ...prev,
      [conversationId]: 0
    }));
  }, [isConnected]);

  // Add reaction to message
  const addReaction = useCallback((conversationId: string, messageId: string, emoji: string) => {
    if (!isConnected || !wsRef.current) return;

    wsRef.current.send(JSON.stringify({
      type: 'add_reaction',
      conversationId,
      messageId,
      emoji
    }));
  }, [isConnected]);

  // Get messages for conversation
  const getMessages = useCallback((conversationId: string) => {
    return messages[conversationId] || [];
  }, [messages]);

  // Get conversation
  const getConversation = useCallback((conversationId: string) => {
    return conversations.find(conv => conv.id === conversationId);
  }, [conversations]);

  // Get unread count for conversation
  const getUnreadCount = useCallback((conversationId: string) => {
    return unreadCounts[conversationId] || 0;
  }, [unreadCounts]);

  // Search messages
  const searchMessages = useCallback((query: string, conversationId?: string) => {
    const allMessages = Object.entries(messages).flatMap(([convId, msgs]) => 
      msgs.map(msg => ({ ...msg, conversationId: convId }))
    );

    const filtered = allMessages.filter(msg => 
      msg.content.toLowerCase().includes(query.toLowerCase()) &&
      (!conversationId || msg.conversationId === conversationId)
    );

    return filtered;
  }, [messages]);

  // Initialize connection
  useEffect(() => {
    const connectTimeout = setTimeout(() => {
      connect();
    }, 0);
    
    return () => {
      clearTimeout(connectTimeout);
      disconnect();
    };
  }, [connect, disconnect]);

  // Cleanup old messages
  useEffect(() => {
    const cleanup = setInterval(() => {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - config.messageRetention);
      
      setMessages(prev => {
        const cleaned: Record<string, Message[]> = {};
        Object.entries(prev).forEach(([convId, msgs]) => {
          cleaned[convId] = msgs.filter(msg => msg.timestamp > cutoffDate);
        });
        return cleaned;
      });
    }, 24 * 60 * 60 * 1000); // Daily cleanup

    return () => clearInterval(cleanup);
  }, [config.messageRetention]);

  return {
    // State
    conversations,
    messages,
    isConnected,
    isConnecting,
    connectionError,
    typingIndicators,
    unreadCounts,
    
    // Actions
    sendMessage,
    sendTypingIndicator,
    markAsRead,
    addReaction,
    getMessages,
    getConversation,
    getUnreadCount,
    searchMessages,
    
    // Connection management
    connect,
    disconnect,
    
    // Utilities
    reconnect: scheduleReconnect
  };
};

export default useRealTimeMessaging;
