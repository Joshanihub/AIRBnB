/**
 * Real-time Chat Component
 * Comprehensive messaging interface with Socket.io
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { cn } from '../../lib/utils';

interface Message {
  id: string;
  conversationId: string;
  sender: {
    id: number;
    profile?: {
      firstName?: string;
      lastName?: string;
      avatar?: string;
    };
  };
  content: string;
  type: 'text' | 'image' | 'file' | 'location';
  metadata?: any;
  replyTo?: any;
  isRead: boolean;
  createdAt: Date;
}

interface Conversation {
  id: string;
  participants: Array<{
    user: {
      id: number;
      profile?: {
        firstName?: string;
        lastName?: string;
        avatar?: string;
      };
    };
  }>;
  lastMessage?: Message;
  _count: {
    messages: number;
  };
  updatedAt: Date;
}

interface ChatProps {
  className?: string;
  onConversationSelect?: (conversationId: string) => void;
}

export function Chat({ className, onConversationSelect }: ChatProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<number>>(new Set());
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Initialize Socket.io connection (moved after function declarations)

  // Load conversations
  const loadConversations = useCallback(async () => {
    try {
      const response = await fetch('/api/v1/chat/conversations', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setConversations(data.data.conversations);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    }
  }, []);

  // Load messages for selected conversation
  const loadMessages = useCallback(async (conversationId: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/v1/chat/conversations/${conversationId}/messages`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data.data.messages);
        scrollToBottom();
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Send message
  const sendMessage = useCallback(async () => {
    if (!newMessage.trim() || !selectedConversation || !socket) return;

    const messageData = {
      conversationId: selectedConversation.id,
      content: newMessage.trim(),
      type: 'text'
    };

    socket.emit('send_message', messageData);
    setNewMessage('');
    setIsTyping(false);
  }, [newMessage, selectedConversation, socket]);

  // Handle typing indicator
  const handleTyping = useCallback((value: string) => {
    setNewMessage(value);
    
    if (!selectedConversation || !socket) return;

    if (value.trim()) {
      if (!isTyping) {
        setIsTyping(true);
        socket.emit('typing_start', { conversationId: selectedConversation.id });
      }
      
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        socket.emit('typing_stop', { conversationId: selectedConversation.id });
      }, 1000);
    } else {
      setIsTyping(false);
      socket.emit('typing_stop', { conversationId: selectedConversation.id });
    }
  }, [selectedConversation, socket, isTyping]);

  // Select conversation
  const selectConversation = useCallback((conversation: Conversation) => {
    setSelectedConversation(conversation);
    loadMessages(conversation.id);
    onConversationSelect?.(conversation.id);
  }, [loadMessages, onConversationSelect]);

  // Search users
  const searchUsers = useCallback(async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const response = await fetch(`/api/v1/chat/users/search?query=${encodeURIComponent(searchQuery)}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.data.users);
      }
    } catch (error) {
      console.error('Failed to search users:', error);
    }
  }, [searchQuery]);

  // Create new conversation
  const createConversation = useCallback(async (userId: number) => {
    try {
      const response = await fetch('/api/v1/chat/conversations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          participantIds: [userId],
          type: 'direct'
        })
      });

      if (response.ok) {
        const data = await response.json();
        loadConversations();
        setSearchResults([]);
        setSearchQuery('');
        selectConversation(data.data);
      }
    } catch (error) {
      console.error('Failed to create conversation:', error);
    }
  }, [loadConversations, selectConversation]);

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Update conversations list
  const updateConversations = useCallback(() => {
    loadConversations();
  }, [loadConversations]);

  // Initialize Socket.io connection
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Connected to chat server');
      loadConversations();
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from chat server');
    });

    newSocket.on('new_message', (message: Message) => {
      if (selectedConversation?.id === message.conversationId) {
        setMessages(prev => [...prev, message]);
        scrollToBottom();
      }
      updateConversations();
    });

    newSocket.on('user_typing', ({ conversationId, userId, isTyping }: any) => {
      if (conversationId === selectedConversation?.id) {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          if (isTyping) {
            newSet.add(userId);
          } else {
            newSet.delete(userId);
          }
          return newSet;
        });
      }
    });

    newSocket.on('user_online', ({ userId }: any) => {
      setOnlineUsers(prev => new Set([...prev, userId]));
    });

    newSocket.on('user_offline', ({ userId }: any) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [loadConversations, updateConversations, selectedConversation?.id]);

  // Load conversations when component mounts
  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // Load messages when selected conversation changes
  useEffect(() => {
    if (selectedConversation?.id) {
      loadMessages(selectedConversation.id);
    }
  }, [selectedConversation?.id, loadMessages]);

  // Format time
  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get conversation name
  const getConversationName = (conversation: Conversation) => {
    const otherParticipant = conversation.participants[0]?.user;
    if (otherParticipant?.profile) {
      return `${otherParticipant.profile.firstName} ${otherParticipant.profile.lastName}`;
    }
    return 'Unknown User';
  };

  return (
    <div className={cn('flex h-full bg-white', className)}>
      {/* Conversations List */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Messages</h2>
          
          {/* Search */}
          <div className="relative">
            <Input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                searchUsers();
              }}
              placeholder="Search users..."
              className="pr-10"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <div className="mt-2 max-h-40 overflow-y-auto">
              {searchResults.map((user) => (
                <div
                  key={user.id}
                  onClick={() => createConversation(user.id)}
                  className="p-2 hover:bg-gray-50 rounded cursor-pointer flex items-center space-x-2"
                >
                  <Avatar 
                    src={user.profile?.avatar} 
                    alt={`${user.profile?.firstName} ${user.profile?.lastName}`}
                    fallback={user.profile?.firstName?.[0] || 'U'}
                    size="sm" 
                  />
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {user.profile?.firstName} {user.profile?.lastName}
                    </div>
                    {user.isOnline && (
                      <Badge variant="success" size="sm">Online</Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {conversations.map((conversation) => (
            <div
              key={conversation.id}
              onClick={() => selectConversation(conversation)}
              className={cn(
                'p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50',
                selectedConversation?.id === conversation.id && 'bg-blue-50'
              )}
            >
              <div className="flex items-start space-x-3">
                <Avatar 
                  src={conversation.participants[0]?.user.profile?.avatar}
                  alt={`${conversation.participants[0]?.user.profile?.firstName} ${conversation.participants[0]?.user.profile?.lastName}`}
                  fallback={conversation.participants[0]?.user.profile?.firstName?.[0] || 'U'}
                  size="md" 
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-900 truncate">
                      {getConversationName(conversation)}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {formatTime(conversation.updatedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-gray-600 truncate">
                      {conversation.lastMessage?.content || 'No messages yet'}
                    </p>
                    {conversation._count.messages > 0 && (
                      <Badge variant="primary" size="sm">
                        {conversation._count.messages}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200 bg-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Avatar 
                  src={selectedConversation.participants[0]?.user.profile?.avatar}
                  alt={`${selectedConversation.participants[0]?.user.profile?.firstName} ${selectedConversation.participants[0]?.user.profile?.lastName}`}
                  fallback={selectedConversation.participants[0]?.user.profile?.firstName?.[0] || 'U'}
                  size="md" 
                />
                <div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {getConversationName(selectedConversation)}
                  </h3>
                  {onlineUsers.has(selectedConversation.participants[0]?.user?.id) && (
                    <Badge variant="success" size="sm">Online</Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex',
                  message.sender.id === parseInt(localStorage.getItem('userId') || '0')
                    ? 'justify-end'
                    : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    'max-w-xs lg:max-w-md',
                    message.sender.id === parseInt(localStorage.getItem('userId') || '0')
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  )}
                >
                  <div className="p-3 rounded-lg">
                    <p className="text-sm">{message.content}</p>
                    <p className={cn(
                      'text-xs mt-1',
                      message.sender.id === parseInt(localStorage.getItem('userId') || '0')
                        ? 'text-blue-100'
                        : 'text-gray-500'
                    )}>
                      {formatTime(message.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing Indicator */}
            {typingUsers.size > 0 && (
              <div className="flex items-center space-x-2 text-gray-500 text-sm">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
                <span>Someone is typing...</span>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-2">
              <Input
                value={newMessage}
                onChange={(e) => handleTyping(e.target.value)}
                placeholder="Type a message..."
                className="flex-1"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />
              <Button onClick={sendMessage} disabled={!newMessage.trim()}>
                Send
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Select a conversation</h3>
            <p className="text-gray-500">Choose a conversation to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default Chat;
