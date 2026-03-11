/**
 * Enhanced WebSocket Manager
 * Integrates real-time messaging with unified data layer
 */

import { useRef, useCallback, useEffect } from 'react';
import { queryClient } from './query-client';
import { queryKeys } from './query-client';
import { Message, Conversation } from '@/types/shared-types';
import { getEnvironmentConfig, isDebugEnabled } from './environment';

interface WebSocketConfig {
  url?: string;
  userId: string;
  heartbeatInterval: number;
  reconnectDelay: number;
  maxReconnectAttempts: number;
  onMessage?: (message: Message) => void;
  onConnectionChange?: (isConnected: boolean) => void;
  onError?: (error: Error) => void;
}

interface WebSocketState {
  isConnected: boolean;
  isConnecting: boolean;
  connectionError: string | null;
  reconnectAttempts: number;
}

class EnhancedWebSocketManager {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private state: WebSocketState = {
    isConnected: false,
    isConnecting: false,
    connectionError: null,
    reconnectAttempts: 0,
  };
  private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(config: WebSocketConfig) {
    this.config = config;
  }

  // Connect to WebSocket
  connect = () => {
    if (this.state.isConnected || this.state.isConnecting) {
      return;
    }

    this.setState({ isConnecting: true, connectionError: null });

    try {
      const envConfig = getEnvironmentConfig();
      let wsUrl = this.config.url || envConfig.wsUrl;
      
      if (isDebugEnabled()) {
        wsUrl = wsUrl || 'ws://localhost:8080';
      }

      if (!wsUrl) {
        throw new Error('WebSocket URL is required');
      }

      this.ws = new WebSocket(wsUrl);
      this.setupEventHandlers();
    } catch (error) {
      this.handleConnectionError(error);
    }
  };

  // Setup WebSocket event handlers
  private setupEventHandlers() {
    if (!this.ws) return;

    this.ws.onopen = () => {
      this.setState({
        isConnected: true,
        isConnecting: false,
        connectionError: null,
        reconnectAttempts: 0,
      });

      this.startHeartbeat();
      this.requestInitialSync();

      if (isDebugEnabled()) {
        console.log('✅ WebSocket connected');
      }

      this.config.onConnectionChange?.(true);
    };

    this.ws.onmessage = (event) => {
      this.handleMessage(event);
    };

    this.ws.onclose = (event) => {
      this.handleDisconnection(event);
    };

    this.ws.onerror = (error) => {
      this.handleConnectionError(error);
    };
  }

  // Handle incoming messages
  private handleMessage(event: MessageEvent) {
    try {
      const data = JSON.parse(event.data);

      switch (data.type) {
        case 'conversations':
          this.updateConversationsCache(data.conversations);
          break;

        case 'messages':
          this.updateMessagesCache(data.conversationId, data.messages);
          break;

        case 'new_message':
          this.handleNewMessage(data.message);
          break;

        case 'message_status':
          this.updateMessageStatus(data.messageId, data.status);
          break;

        case 'typing':
          this.handleTypingIndicator(data.conversationId, data.userId, data.isTyping);
          break;

        case 'read_receipt':
          this.handleReadReceipt(data.conversationId, data.messageId);
          break;

        case 'heartbeat':
          // Heartbeat response - no action needed
          if (isDebugEnabled()) {
            console.log('💓 Heartbeat received');
          }
          break;

        default:
          if (isDebugEnabled()) {
            console.warn('Unknown message type:', data.type);
          }
      }
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  }

  // Update conversations cache
  private updateConversationsCache(conversations: Conversation[]) {
    queryClient.setQueryData(queryKeys.messaging.conversations(), (old: any) => ({
      ...old,
      data: conversations,
    }));

    // Notify about latest conversation if callback exists
    if (this.config.onMessage && conversations.length > 0) {
      // Create a mock message from the conversation for compatibility
      const conversation = conversations[0];
      const participant = conversation.participants[0]; // Use first participant
      const mockMessage: Message = {
        id: `msg-${conversation.id}-${Date.now()}`,
        conversationId: conversation.id,
        senderId: participant?.id || 'unknown',
        senderName: participant?.name || 'Unknown',
        senderAvatar: participant?.avatar || '',
        content: conversation.lastMessage?.content || '',
        timestamp: conversation.lastMessage?.timestamp || new Date(),
        type: conversation.lastMessage?.type || 'text',
        status: conversation.lastMessage?.status || 'sent'
      };
      this.config.onMessage(mockMessage);
    }
  }

  // Update messages cache
  private updateMessagesCache(conversationId: string, messages: Message[]) {
    queryClient.setQueryData(queryKeys.messaging.messages(conversationId), (old: any) => {
      const currentMessages = old?.data || [];
      return {
        ...old,
        data: [...currentMessages, ...messages],
      };
    });
  }

  // Handle new message
  private handleNewMessage(message: Message) {
    // Update messages cache
    queryClient.setQueryData(queryKeys.messaging.messages(message.conversationId), (old: any) => {
      const currentMessages = old?.data || [];
      return {
        ...old,
        data: [...currentMessages, message],
      };
    });

    // Update conversation last message
    queryClient.setQueryData(queryKeys.messaging.conversations(), (old: any) => {
      const conversations = old?.data || [];
      return {
        ...old,
        data: conversations.map((conv: Conversation) => 
          conv.id === message.conversationId
            ? { ...conv, lastMessage: message, updatedAt: new Date() }
            : conv
        ),
      };
    });

    // Update unread count
    if (message.senderId !== this.config.userId) {
      queryClient.setQueryData(queryKeys.messaging.conversations(), (old: any) => {
        const conversations = old?.data || [];
        return {
          ...old,
          data: conversations.map((conv: Conversation) => 
            conv.id === message.conversationId
              ? { ...conv, unreadCount: (conv.unreadCount || 0) + 1 }
              : conv
          ),
        };
      });
    }

    this.config.onMessage?.(message);
  }

  // Update message status
  private updateMessageStatus(messageId: string, status: Message['status']) {
    queryClient.setQueryData(queryKeys.messaging.messages(''), (old: any) => {
      const messages = old?.data || [];
      return {
        ...old,
        data: messages.map((msg: Message) => 
          msg.id === messageId ? { ...msg, status } : msg
        ),
      };
    });
  }

  // Handle typing indicators
  private handleTypingIndicator(conversationId: string, userId: string, isTyping: boolean) {
    // This would update a separate typing indicators cache
    if (isDebugEnabled()) {
      console.log(`👆 ${userId} ${isTyping ? 'started' : 'stopped'} typing in ${conversationId}`);
    }
  }

  // Handle read receipts
  private handleReadReceipt(conversationId: string, messageId: string) {
    queryClient.setQueryData(queryKeys.messaging.conversations(), (old: any) => {
      const conversations = old?.data || [];
      return {
        ...old,
        data: conversations.map((conv: Conversation) => 
          conv.id === conversationId
            ? { ...conv, unreadCount: Math.max(0, (conv.unreadCount || 0) - 1) }
            : conv
        ),
      };
    });
  }

  // Start heartbeat
  private startHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
    }

    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'heartbeat' }));
      }
    }, this.config.heartbeatInterval);
  }

  // Request initial sync
  private requestInitialSync() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({
        type: 'initial_sync',
        userId: this.config.userId,
      }));
    }
  }

  // Handle connection errors
  private handleConnectionError(error: any) {
    const errorMessage = error?.message || 'Connection failed';
    
    this.setState({
      isConnected: false,
      isConnecting: false,
      connectionError: errorMessage,
    });

    this.config.onError?.(new Error(errorMessage));
    this.scheduleReconnect();
  }

  // Handle disconnection
  private handleDisconnection(event: CloseEvent) {
    this.clearHeartbeat();
    
    this.setState({
      isConnected: false,
      isConnecting: false,
      connectionError: event.reason || 'Disconnected',
    });

    this.config.onConnectionChange?.(false);
    this.scheduleReconnect();
  }

  // Schedule reconnection
  private scheduleReconnect() {
    if (this.state.reconnectAttempts >= this.config.maxReconnectAttempts) {
      if (isDebugEnabled()) {
        console.log('🚫 Max reconnection attempts reached');
      }
      return;
    }

    this.reconnectTimeout = setTimeout(() => {
      this.setState({
        reconnectAttempts: this.state.reconnectAttempts + 1,
      });
      
      if (isDebugEnabled()) {
        console.log(`🔄 Reconnection attempt ${this.state.reconnectAttempts + 1}`);
      }
      
      this.connect();
    }, this.config.reconnectDelay);
  }

  // Clear heartbeat
  private clearHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  // Update state
  private setState(updates: Partial<WebSocketState>) {
    this.state = { ...this.state, ...updates };
  }

  // Disconnect
  disconnect() {
    this.clearHeartbeat();
    
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect');
      this.ws = null;
    }

    this.setState({
      isConnected: false,
      isConnecting: false,
      connectionError: null,
      reconnectAttempts: 0,
    });

    this.config.onConnectionChange?.(false);
  }

  // Get current state
  getState(): WebSocketState {
    return { ...this.state };
  }

  // Send message
  sendMessage(message: Partial<Message>) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.warn('Cannot send message - WebSocket not connected');
    }
  }

  // Cleanup
  cleanup() {
    this.disconnect();
  }
}

// Create hook for WebSocket management
export function useWebSocket(config: WebSocketConfig) {
  const managerRef = useRef<EnhancedWebSocketManager | null>(null);

  useEffect(() => {
    managerRef.current = new EnhancedWebSocketManager(config);
    
    return () => {
      managerRef.current?.cleanup();
      managerRef.current = null;
    };
  }, [config]); // Only recreate if config changes

  return {
    connect: () => managerRef.current?.connect(),
    disconnect: () => managerRef.current?.disconnect(),
    sendMessage: (message: Partial<Message>) => managerRef.current?.sendMessage(message),
    getState: () => managerRef.current?.getState(),
    isConnected: () => managerRef.current?.getState().isConnected || false,
    isConnecting: () => managerRef.current?.getState().isConnecting || false,
  };
}

export default EnhancedWebSocketManager;
