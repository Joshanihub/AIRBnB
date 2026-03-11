'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Paperclip, Smile, MoreVertical, Phone, Video, Info } from 'lucide-react';
import { 
  useConversations, 
  useMessages, 
  useSendMessage, 
  useMarkMessageAsRead,
  useTypingIndicator
} from '@/hooks/useUnifiedQuery';
import { QueryErrorBoundary } from '@/components/ui/ErrorBoundary';
import { formatRelativeTime } from '@/lib/shared-utils';
import { ApiError } from '@/lib/unified-api';
import { Message, Conversation } from '@/types/shared-types';

const UnifiedMessagingExample: React.FC = () => {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageInput, setMessageInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Query hooks
  const { data: conversationsData, isLoading: conversationsLoading, error: conversationsError } = useConversations();
  const { data: messagesData, isLoading: messagesLoading } = useMessages(selectedConversation || '');
  
  // Mutation hooks
  const sendMessage = useSendMessage();
  const markAsRead = useMarkMessageAsRead();
  const typing = useTypingIndicator();
  
  const conversations = useMemo(() => conversationsData?.data || [], [conversationsData]);
  const messages = useMemo(() => messagesData?.data || [], [messagesData]);
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, markAsRead]);
  
  // Mark messages as read when conversation is selected
  useEffect(() => {
    if (selectedConversation && messages.length > 0) {
      const unreadMessages = messages.filter(msg => msg.status !== 'read');
      unreadMessages.forEach(msg => {
        markAsRead.mutate({
          conversationId: selectedConversation,
          messageId: msg.id,
        });
      });
    }
  }, [selectedConversation, messages, markAsRead]);
  
  const handleSendMessage = () => {
    if (!messageInput.trim() || !selectedConversation) return;
    
    sendMessage.mutate({
      conversationId: selectedConversation,
      content: messageInput.trim(),
    });
    
    setMessageInput('');
  };
  
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  const selectedConv = conversations.find(conv => conv.id === selectedConversation);
  
  return (
    <QueryErrorBoundary>
      <div className="flex h-screen bg-bnb-neutral-50">
        {/* Conversations List */}
        <div className="w-80 border-r border-bnb-silver/30 bg-white">
          <div className="p-4 border-b border-bnb-silver/30">
            <h2 className="text-lg font-semibold text-bnb-neutral-800">Messages</h2>
          </div>
          
          {conversationsLoading ? (
            <div className="p-4 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-bnb-accent mx-auto"></div>
            </div>
          ) : conversationsError ? (
            <div className="p-4 text-center text-red-500">
              Error loading conversations: {(conversationsError as ApiError).message}
            </div>
          ) : (
            <div className="overflow-y-auto h-full">
              {conversations.length === 0 ? (
                <div className="p-8 text-center text-bnb-neutral-600">
                  No conversations yet
                </div>
              ) : (
                conversations.map((conversation: Conversation) => (
                  <div
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className={`p-4 border-b border-bnb-silver/20 cursor-pointer hover:bg-bnb-glass/50 transition-colors ${
                      selectedConversation === conversation.id ? 'bg-bnb-accent/10 border-l-4 border-l-bnb-accent' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-full bg-bnb-glass/50 flex items-center justify-center">
                        <span className="text-sm font-medium text-bnb-neutral-800">
                          {conversation.participants[0]?.name?.charAt(0) || '?'}
                        </span>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-medium text-bnb-neutral-800 truncate">
                            {conversation.participants[0]?.name || 'Unknown'}
                          </h3>
                          <span className="text-xs text-bnb-neutral-500">
                            {formatRelativeTime(conversation.lastMessage.timestamp)}
                          </span>
                        </div>
                        
                        <p className="text-sm text-bnb-neutral-600 truncate mb-1">
                          {conversation.lastMessage.content}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className={`text-xs ${
                            conversation.participants[0]?.isOnline ? 'text-green-500' : 'text-bnb-neutral-400'
                          }`}>
                            {conversation.participants[0]?.isOnline ? 'Active now' : 'Offline'}
                          </span>
                          
                          {conversation.unreadCount > 0 && (
                            <span className="bg-bnb-accent text-white text-xs rounded-full px-2 py-1">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        
        {/* Messages Area */}
        <div className="flex-1 flex flex-col">
          {selectedConv ? (
            <>
              {/* Conversation Header */}
              <div className="p-4 border-b border-bnb-silver/30 bg-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-bnb-glass/50 flex items-center justify-center">
                    <span className="text-sm font-medium text-bnb-neutral-800">
                      {selectedConv.participants[0]?.name?.charAt(0) || '?'}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-medium text-bnb-neutral-800">
                      {selectedConv.participants[0]?.name || 'Unknown'}
                    </h3>
                    <p className="text-sm text-bnb-neutral-600">
                      {selectedConv.participants[0]?.isOnline ? 'Active now' : 'Offline'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-bnb-glass/50 rounded-full transition-colors">
                    <Phone className="w-5 h-5 text-bnb-neutral-600" />
                  </button>
                  <button className="p-2 hover:bg-bnb-glass/50 rounded-full transition-colors">
                    <Video className="w-5 h-5 text-bnb-neutral-600" />
                  </button>
                  <button className="p-2 hover:bg-bnb-glass/50 rounded-full transition-colors">
                    <Info className="w-5 h-5 text-bnb-neutral-600" />
                  </button>
                </div>
              </div>
              
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading ? (
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-bnb-accent mx-auto"></div>
                  </div>
                ) : (
                  <>
                    {messages.length === 0 ? (
                      <div className="text-center text-bnb-neutral-600 py-8">
                        No messages yet. Start the conversation!
                      </div>
                    ) : (
                      messages.map((message: Message) => (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.senderId === 'current-user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                            message.senderId === 'current-user'
                              ? 'bg-bnb-accent text-white'
                              : 'bg-bnb-glass/50 text-bnb-neutral-800'
                          }`}>
                            <p className="text-sm">{message.content}</p>
                            <div className={`text-xs mt-1 ${
                              message.senderId === 'current-user' ? 'text-bnb-accent/70' : 'text-bnb-neutral-500'
                            }`}>
                              {message.status === 'sending' && 'Sending...'}
                              {message.status === 'sent' && 'Sent'}
                              {message.status === 'delivered' && 'Delivered'}
                              {message.status === 'read' && 'Read'}
                              {message.status === 'failed' && 'Failed to send'}
                              {' • ' + formatRelativeTime(message.timestamp)}
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>
              
              {/* Message Input */}
              <div className="p-4 border-t border-bnb-silver/30 bg-white">
                <div className="flex items-center gap-2">
                  <button className="p-2 hover:bg-bnb-glass/50 rounded-full transition-colors">
                    <Paperclip className="w-5 h-5 text-bnb-neutral-600" />
                  </button>
                  
                  <input
                    type="text"
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-bnb-silver/30 rounded-full focus:outline-none focus:ring-2 focus:ring-bnb-accent/50"
                    disabled={sendMessage.isPending}
                  />
                  
                  <button className="p-2 hover:bg-bnb-glass/50 rounded-full transition-colors">
                    <Smile className="w-5 h-5 text-bnb-neutral-600" />
                  </button>
                  
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageInput.trim() || sendMessage.isPending}
                    className="p-2 bg-bnb-accent text-white rounded-full hover:bg-bnb-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                
                {sendMessage.isError && (
                  <div className="mt-2 text-sm text-red-500">
                    Failed to send message. Please try again.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-bnb-neutral-600">
              <div className="text-center">
                <div className="w-16 h-16 bg-bnb-glass/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Info className="w-8 h-8 text-bnb-neutral-400" />
                </div>
                <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
                <p>Choose a conversation from the list to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </QueryErrorBoundary>
  );
};

export default UnifiedMessagingExample;
