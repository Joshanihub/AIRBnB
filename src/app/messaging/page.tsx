"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send,
  Paperclip,
  Smile,
  Phone,
  Video,
  MoreVertical,
  Search,
  Filter,
  Star,
  Clock,
  Check,
  CheckCheck,
  User,
  Home,
  X,
  Plus,
  Loader2,
  MessageSquare,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/hooks/useUnifiedAuth';
import api from '@/services/api';
import Link from 'next/link';

interface ApiConversation {
  id: number;
  conversation_id: number;
  name: string;
  business_name: string | null;
  profile_picture_url: string | null;
  last_message: string;
  last_message_at: string;
  unread_count: number;
}

interface ApiMessage {
  id: number;
  conversation_id: number;
  sender_id: number;
  receiver_id: number;
  content: string;
  is_read: boolean;
  context_id: string | null;
  translation: any;
  created_at: string;
  users_Message_sender_idTousers?: {
    id: number;
    name: string;
    profile_picture_url: string | null;
  };
}

interface SearchUser {
  id: number;
  name: string;
  business_name: string | null;
  profile_picture_url: string | null;
  role: string;
  is_superhost: boolean;
  trust_score: number;
  property_count: number;
}

export default function MessagingPage() {
  const { user, token } = useAuth();
  const [conversations, setConversations] = useState<ApiConversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<ApiConversation | null>(null);
  const [messages, setMessages] = useState<ApiMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [showNewChat, setShowNewChat] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchUser[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch conversations from API
  const fetchConversations = useCallback(async () => {
    if (!token) return;
    try {
      const res = await api.get('/chat/conversations');
      setConversations(res.data);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (otherUserId: number) => {
    if (!token) return;
    try {
      const res = await api.get(`/chat/${otherUserId}`);
      setMessages(res.data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  }, [token]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Poll for new messages every 5 seconds
  useEffect(() => {
    if (!selectedConversation || !token) return;

    const poll = () => {
      fetchMessages(selectedConversation.id);
      fetchConversations();
    };

    pollRef.current = setInterval(poll, 5000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [selectedConversation, token, fetchMessages, fetchConversations]);

  const handleSelectConversation = async (conv: ApiConversation) => {
    setSelectedConversation(conv);
    setMobileShowChat(true);
    setMessagesLoading(true);
    await fetchMessages(conv.id);
    setMessagesLoading(false);
  };

  // Send message via API
  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || sending) return;

    const content = newMessage.trim();
    setNewMessage('');
    setSending(true);

    // Optimistic update
    const optimisticMsg: ApiMessage = {
      id: Date.now(),
      conversation_id: selectedConversation.conversation_id,
      sender_id: user?.id || 0,
      receiver_id: selectedConversation.id,
      content,
      is_read: false,
      context_id: null,
      translation: null,
      created_at: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      await api.post('/chat/send', {
        receiver_id: selectedConversation.id,
        content,
      });
      // Refresh messages to get server-confirmed version
      await fetchMessages(selectedConversation.id);
      fetchConversations();
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
      setNewMessage(content); // Restore the message
    } finally {
      setSending(false);
    }
  };

  // Search users for new conversation
  const searchUsers = async (query: string) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearchingUsers(true);
    try {
      const res = await api.get(`/chat/search-users?query=${encodeURIComponent(query)}`);
      setSearchResults(res.data);
    } catch (error) {
      console.error('Failed to search users:', error);
    } finally {
      setSearchingUsers(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (userSearchQuery) searchUsers(userSearchQuery);
    }, 300);
    return () => clearTimeout(timeout);
  }, [userSearchQuery]);

  const startNewConversation = (targetUser: SearchUser) => {
    const newConv: ApiConversation = {
      id: targetUser.id,
      conversation_id: 0,
      name: targetUser.name,
      business_name: targetUser.business_name,
      profile_picture_url: targetUser.profile_picture_url,
      last_message: '',
      last_message_at: new Date().toISOString(),
      unread_count: 0,
    };
    setSelectedConversation(newConv);
    setMessages([]);
    setShowNewChat(false);
    setUserSearchQuery('');
    setSearchResults([]);
    setMobileShowChat(true);
  };

  const formatTimestamp = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const filteredConversations = conversations.filter(conv => {
    if (!searchTerm) return true;
    return conv.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           conv.business_name?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Auth guard
  if (!user) {
    return (
      <div className="h-screen bg-bnb-dark flex items-center justify-center">
        <div className="text-center">
          <MessageSquare className="w-16 h-16 text-bnb-silver/20 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-bnb-cream mb-2">Sign in to message</h2>
          <p className="text-bnb-silver mb-6">Log in to chat with hosts and guests</p>
          <Link href="/login?redirect=/messaging">
            <Button variant="primary" size="lg">Sign In</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-bnb-dark text-bnb-cream flex pt-16">
      {/* Conversations Sidebar */}
      <div className={`w-full md:w-80 border-r border-bnb-silver/20 flex flex-col ${mobileShowChat ? 'hidden md:flex' : 'flex'}`}>
        {/* Header */}
        <div className="p-4 border-b border-bnb-silver/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-bnb-cream">Messages</h2>
            <Button variant="ghost" size="sm" onClick={() => setShowNewChat(!showNewChat)}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          {showNewChat ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Search users..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  leftIcon={Search}
                  className="text-sm"
                />
                <Button variant="ghost" size="sm" onClick={() => { setShowNewChat(false); setUserSearchQuery(''); setSearchResults([]); }}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              {searchingUsers && <div className="flex justify-center py-2"><Loader2 className="w-4 h-4 animate-spin text-bnb-accent" /></div>}
              {searchResults.map(u => (
                <button
                  key={u.id}
                  onClick={() => startNewConversation(u)}
                  className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-bnb-glass/50 transition-colors text-left"
                >
                  <Avatar src={u.profile_picture_url || `https://ui-avatars.com/api/?name=${u.name}&background=EB5E28&color=fff`} alt={u.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-bnb-cream truncate">{u.name}</p>
                    <p className="text-xs text-bnb-silver">{u.role.toLowerCase() === 'host' ? 'Host' : 'Guest'} {u.is_superhost ? '· Superhost' : ''}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <Input
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              leftIcon={Search}
              className="text-sm"
            />
          )}
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-bnb-accent" /></div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-10 h-10 text-bnb-silver/20 mx-auto mb-3" />
              <p className="text-bnb-silver text-sm">No conversations yet</p>
              <Button variant="ghost" size="sm" className="mt-3" onClick={() => setShowNewChat(true)}>
                Start a conversation
              </Button>
            </div>
          ) : (
            filteredConversations.map((conversation) => (
              <div
                key={`${conversation.conversation_id}-${conversation.id}`}
                onClick={() => handleSelectConversation(conversation)}
                className={`
                  p-4 border-b border-bnb-silver/10 cursor-pointer transition-colors
                  hover:bg-bnb-glass/50
                  ${selectedConversation?.id === conversation.id ? 'bg-bnb-accent/10' : ''}
                `}
              >
                <div className="flex items-start gap-3">
                  <Avatar
                    src={conversation.profile_picture_url || `https://ui-avatars.com/api/?name=${conversation.name}&background=EB5E28&color=fff`}
                    alt={conversation.name}
                    size="md"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="font-medium text-bnb-cream truncate">
                        {conversation.name}
                      </h3>
                      <span className="text-xs text-bnb-silver flex-shrink-0 ml-2">
                        {formatTimestamp(conversation.last_message_at)}
                      </span>
                    </div>
                    
                    {conversation.business_name && (
                      <div className="flex items-center gap-1 text-xs text-bnb-silver mb-1">
                        <Home className="w-3 h-3" />
                        <span className="truncate">{conversation.business_name}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-bnb-silver truncate flex-1">
                        {conversation.last_message || 'No messages yet'}
                      </p>
                      
                      {conversation.unread_count > 0 && (
                        <Badge variant="primary" size="sm" className="ml-2 flex-shrink-0">
                          {conversation.unread_count}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {selectedConversation ? (
        <div className={`flex-1 flex flex-col ${!mobileShowChat ? 'hidden md:flex' : 'flex'}`}>
          {/* Chat Header */}
          <div className="p-4 border-b border-bnb-silver/20 bg-bnb-glass/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button className="md:hidden p-2 hover:bg-bnb-glass rounded-lg" onClick={() => setMobileShowChat(false)}>
                  <ArrowLeft className="w-5 h-5 text-bnb-cream" />
                </button>
                <Avatar
                  src={selectedConversation.profile_picture_url || `https://ui-avatars.com/api/?name=${selectedConversation.name}&background=EB5E28&color=fff`}
                  alt={selectedConversation.name}
                  size="md"
                />
                
                <div>
                  <h3 className="font-semibold text-bnb-cream">
                    {selectedConversation.name}
                  </h3>
                  {selectedConversation.business_name && (
                    <p className="text-sm text-bnb-silver">{selectedConversation.business_name}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messagesLoading ? (
              <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-bnb-accent" /></div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <MessageSquare className="w-12 h-12 text-bnb-silver/20 mb-3" />
                <p className="text-bnb-silver">No messages yet. Say hello!</p>
              </div>
            ) : (
              messages.map((message) => {
                const isMe = message.sender_id === user?.id;
                const sender = message.users_Message_sender_idTousers;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className="max-w-xs lg:max-w-md">
                      <div className="flex items-end gap-2 mb-1">
                        {!isMe && (
                          <Avatar
                            src={sender?.profile_picture_url || selectedConversation.profile_picture_url || `https://ui-avatars.com/api/?name=${sender?.name || selectedConversation.name}&background=EB5E28&color=fff`}
                            alt={sender?.name || selectedConversation.name}
                            size="sm"
                          />
                        )}
                        <div className={`
                          px-4 py-2.5 rounded-2xl
                          ${isMe 
                            ? 'bg-bnb-accent text-white' 
                            : 'bg-bnb-glass text-bnb-cream'
                          }
                        `}>
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        </div>
                      </div>
                      
                      <div className={`
                        flex items-center gap-1 text-xs text-bnb-silver
                        ${isMe ? 'justify-end' : 'justify-start'}
                      `}>
                        <span>{formatTimestamp(message.created_at)}</span>
                        {isMe && (
                          message.is_read 
                            ? <CheckCheck className="w-3 h-3 text-blue-400" />
                            : <Check className="w-3 h-3 text-bnb-silver" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-bnb-silver/20 bg-bnb-glass/50">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Input
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  className="resize-none"
                />
              </div>
              
              <Button
                variant="primary"
                size="sm"
                onClick={sendMessage}
                disabled={!newMessage.trim() || sending}
                isLoading={sending}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 hidden md:flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 bg-bnb-glass rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageSquare className="w-10 h-10 text-bnb-silver" />
            </div>
            <h3 className="text-xl font-semibold text-bnb-cream mb-2">Select a conversation</h3>
            <p className="text-bnb-silver">Choose a conversation from the sidebar to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
}
