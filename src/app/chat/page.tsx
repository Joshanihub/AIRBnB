'use client';

import React, { useEffect, useRef, useState, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/hooks/useUnifiedAuth';
import axios from 'axios';
import { ArrowLeft, Search, MessageSquare, Send, Sparkles, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { format } from 'date-fns';

type Conversation = {
  id: number;
  name: string;
  business_name?: string;
  profile_picture_url?: string;
  unread_count?: number;
};

type SearchableUser = {
  id: number;
  name: string;
  business_name?: string;
  profile_picture_url?: string;
  role: string;
  is_superhost?: boolean;
  trust_score: number;
  property_count: number;
  sample_property?: {
    id: number;
    name: string;
    price_per_night: number;
    currency: string;
  };
};

type ChatMessage = {
  id: number;
  sender_id: number;
  content: string;
  created_at: string;
  is_read?: boolean;
};

type AssistantAction = { label: string; href: string };

type AssistantMessage = {
  role: 'user' | 'assistant';
  content: string;
  suggestions?: string[];
  actions?: AssistantAction[];
  recommendations?: Array<{ id: number; name: string; address?: string; price_per_night: number; currency?: string }>;
  escalateToHuman?: boolean;
};

function ChatPageWrapper() {
  return (
    <Suspense fallback={<div>Loading chat...</div>}>
      <ChatPage />
    </Suspense>
  );
}

export default ChatPageWrapper;

function ChatPage() {
  const { user, token } = useAuth();
  const searchParams = useSearchParams();
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUser, setSelectedUser] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([]);
  const [assistantLoading, setAssistantLoading] = useState(false);
  const [assistantMode, setAssistantMode] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchableUser[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [conversationSearchQuery, setConversationSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const assistantMessagesContainerRef = useRef<HTMLDivElement>(null);
  const userMessagesContainerRef = useRef<HTMLDivElement>(null);

  const fetchConversations = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${apiBaseUrl}/chat/conversations`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = Array.isArray(res.data) ? res.data : [];
      setConversations(data);
      setError('');

      const requestedUserId = Number(searchParams?.get('user')) || Number(searchParams?.get('otherUserId'));
      if (requestedUserId) {
        const matched = data.find((c: Conversation) => c.id === requestedUserId);
        if (matched) {
          setSelectedUser(matched);
        } else {
          // Create a temporary conversation object for the host
          setSelectedUser({
            id: requestedUserId,
            name: `Host #${requestedUserId}`,
            business_name: 'Direct conversation'
          });
        }
      }
    } catch (err: any) {
      setConversations([]);
      setError(err?.response?.data?.message || 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, [token, searchParams, apiBaseUrl]);

  const fetchMessages = useCallback(async (otherUserId: number) => {
    try {
      const res = await axios.get(`${apiBaseUrl}/chat/${otherUserId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(Array.isArray(res.data) ? res.data : []);
      setError('');
    } catch (err: any) {
      setMessages([]);
      setError(err?.response?.data?.message || 'Failed to load messages');
    }
  }, [token, apiBaseUrl]);

  useEffect(() => {
    if (token) fetchConversations();
  }, [token, fetchConversations]);

  useEffect(() => {
    if (selectedUser && token) {
      fetchMessages(selectedUser.id);
      const interval = setInterval(() => fetchMessages(selectedUser.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser, token, fetchMessages]);

  const scrollToBottom = useCallback(() => {
    const container = assistantMode ? assistantMessagesContainerRef.current : userMessagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [assistantMode]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, assistantMessages, scrollToBottom]);

  useEffect(() => {
    // Scroll to bottom when new message is added
    const timer = setTimeout(() => {
      scrollToBottom();
    }, 100);
    return () => clearTimeout(timer);
  }, [messages.length, assistantMessages.length, scrollToBottom]);

  useEffect(() => {
    // Update filtered conversations when conversations change
    setFilteredConversations(conversations);
  }, [conversations]);


  const handleUserSearch = async (query: string) => {
    setUserSearchQuery(query);
    if (!query || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchLoading(true);
      const res = await axios.get(`${apiBaseUrl}/chat/search-users?query=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSearchResults(res.data || []);
    } catch (err: any) {
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSelectUser = (user: SearchableUser) => {
    setSelectedUser({
      id: user.id,
      name: user.name,
      business_name: user.business_name,
      profile_picture_url: user.profile_picture_url
    });
    setShowUserSearch(false);
    setUserSearchQuery('');
    setSearchResults([]);
    setAssistantMode(false);
  };

  const handleConversationSearch = (query: string) => {
    setConversationSearchQuery(query);
    if (!query || query.length < 2) {
      setFilteredConversations(conversations);
      return;
    }
    const filtered = conversations.filter(conv =>
      conv.name.toLowerCase().includes(query.toLowerCase()) ||
      (conv.business_name && conv.business_name.toLowerCase().includes(query.toLowerCase()))
    );
    setFilteredConversations(filtered);
  };

  const handleClearChat = () => {
    if (selectedUser) {
      setMessages([]);
      // Optionally, you could also clear messages on the backend
      if (confirm('Are you sure you want to clear this conversation?')) {
        // Add API call to clear messages if needed
        setMessages([]);
      }
    } else if (assistantMode) {
      setAssistantMessages([]);
      if (confirm('Are you sure you want to clear your conversation with Mira?')) {
        setAssistantMessages([]);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser || !token) return;

    const outbound = newMessage;
    setNewMessage('');

    const localMessage: ChatMessage = {
      id: Date.now(),
      sender_id: user?.id || 0,
      content: outbound,
      created_at: new Date().toISOString(),
      is_read: false
    };
    setMessages((prev) => [...prev, localMessage]);

    try {
      const res = await axios.post(
        `${apiBaseUrl}/chat/send`,
        { receiver_id: selectedUser.id, content: outbound },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages((prev) => prev.map((m) => (m.id === localMessage.id ? res.data : m)));
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== localMessage.id));
      alert('Message failed to send. Please retry.');
    }
  };

  const assistantApiUrl = process.env.NEXT_PUBLIC_AI_ASSISTANT_URL || '/api/intelligence/assistant/chat';

  const handleAssistantSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !token) return;

    const outbound = newMessage;
    setAssistantMessages((prev) => [...prev, { role: 'user', content: outbound }]);
    setNewMessage('');
    setAssistantLoading(true);

    try {
      const sessionKey = 'mira_chat_session_id';
      let sessionId = localStorage.getItem(sessionKey);
      if (!sessionId) {
        sessionId = `mira_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        localStorage.setItem(sessionKey, sessionId);
      }

      // Check if user is asking for property recommendations
      const isPropertyQuery = /\b(stays?|properties?|rooms?|places?|accommodations?)\b/i.test(outbound) ||
                             /\b(under|below|less than)\s+\d+\b/i.test(outbound) ||
                             /\b\d+\s*(dollars?|usd|kes|shillings?)\b/i.test(outbound);

      let recommendations = [];
      if (isPropertyQuery) {
        try {
          // Extract price range if mentioned
          const priceMatch = outbound.match(/(?:under|below|less than)\s+(\d+)/i);
          const priceRange = priceMatch ? `0-${priceMatch[1]}` : undefined;

          const recRes = await axios.get(`${apiBaseUrl}/chat/recommendations/properties`, {
            params: { limit: 3, price_range: priceRange },
            headers: { Authorization: `Bearer ${token}` }
          });

          recommendations = recRes.data.map((prop: any) => ({
            id: prop.id,
            name: prop.name,
            address: prop.address,
            price_per_night: prop.price_per_night,
            currency: prop.currency
          }));
        } catch (recError) {
          console.error('Failed to fetch recommendations:', recError);
        }
      }

      const res = await axios.post(
        assistantApiUrl,
        { message: outbound, sessionId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAssistantMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.data?.reply || 'I could not generate a response right now.',
          suggestions: res.data?.suggestions || [],
          actions: res.data?.actions || [],
          recommendations: recommendations.length > 0 ? recommendations : res.data?.recommendations || [],
          escalateToHuman: !!res.data?.escalateToHuman
        }
      ]);
    } catch (error) {
      console.error('Assistant API error:', error);
      setAssistantMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'I am currently unavailable. Please try again in a moment.',
          actions: [{ label: 'Browse stays', href: '/rooms' }]
        }
      ]);
    } finally {
      setAssistantLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-24 pb-10 px-6 sm:px-10 lg:px-16">
      <div className="max-w-6xl mx-auto h-[80vh] flex glass-panel rounded-[40px] border-white/10 overflow-hidden shadow-2xl">
        <div className={clsx('w-full md:w-80 border-r border-white/5 flex flex-col transition-all', selectedUser ? 'hidden md:flex' : 'flex')}>
          <div className="p-8 border-b border-white/5">
            <h1 className="text-2xl font-bold text-bnb-cream tracking-tight mb-6">Messages</h1>
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-10 py-3 text-sm text-bnb-cream"
                value={conversationSearchQuery}
                onChange={(e) => handleConversationSearch(e.target.value)}
              />
              {conversationSearchQuery && (
                <button
                  onClick={() => handleConversationSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-bnb-silver/40 hover:text-bnb-cream transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowUserSearch(!showUserSearch)}
              className="w-full bg-bnb-accent/10 border border-bnb-accent/30 rounded-2xl px-4 py-3 text-sm text-bnb-accent font-medium hover:bg-bnb-accent/20 transition-colors"
            >
              + Start new conversation
            </button>
          </div>

          {showUserSearch && (
            <div className="border-b border-white/5 p-4 bg-white/[0.02]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => handleUserSearch(e.target.value)}
                  placeholder="Search users by name, business, or email..."
                  className="w-full bg-white/5 border border-white/5 rounded-xl pl-10 pr-4 py-2.5 text-sm text-bnb-cream placeholder-bnb-silver/40"
                  autoFocus
                />
              </div>
              {searchLoading && (
                <div className="mt-2 text-xs text-bnb-silver/40 text-center">Searching...</div>
              )}
              {searchResults.length > 0 && (
                <div className="mt-3 max-h-48 overflow-y-auto custom-scrollbar">
                  {searchResults.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => handleSelectUser(user)}
                      className="w-full p-3 flex items-center gap-3 hover:bg-white/5 rounded-lg transition-colors text-left"
                    >
                      <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10 shrink-0">
                        <Image
                          src={user.profile_picture_url || `https://ui-avatars.com/api/?name=${user.name}`}
                          alt={user.name}
                          width={32}
                          height={32}
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-bnb-cream truncate">{user.name}</p>
                        <p className="text-xs text-bnb-silver/60 truncate">
                          {user.business_name || `${user.property_count} properties`}
                        </p>
                      </div>
                      {user.is_superhost && (
                        <span className="text-xs bg-bnb-accent/20 text-bnb-accent px-2 py-1 rounded-full">Superhost</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <button
              onClick={() => {
                setAssistantMode(true);
                setSelectedUser(null);
              }}
              className={clsx(
                'w-full p-6 flex items-center gap-4 transition-all hover:bg-white/5 border-b border-white/5',
                assistantMode ? 'bg-bnb-accent/5 border-r-4 border-r-bnb-accent' : ''
              )}
            >
              <div className="w-12 h-12 rounded-full border-2 border-white/5 shrink-0 bg-bnb-accent/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-bnb-accent" />
              </div>
              <div className="flex-1 text-left min-w-0">
                <p className="font-bold text-bnb-cream truncate">Mira AI Assistant</p>
                <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest truncate">Actionable recommendations</p>
              </div>
            </button>

            {loading ? (
              <div className="p-6 text-xs text-bnb-silver/40 uppercase tracking-widest">Loading conversations...</div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-10 text-center space-y-4">
                <MessageSquare className="w-10 h-10 text-bnb-silver/10 mx-auto" />
                <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">
                  {conversationSearchQuery ? 'No conversations found' : 'No conversations yet'}
                </p>
                <Link href="/rooms" className="inline-block text-xs text-bnb-accent underline">
                  {conversationSearchQuery ? 'Clear search' : 'Browse stays and start a chat'}
                </Link>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => {
                    setAssistantMode(false);
                    setSelectedUser(conv);
                  }}
                  className={clsx(
                    'w-full p-6 flex items-center gap-4 transition-all hover:bg-white/5 border-b border-white/5',
                    selectedUser?.id === conv.id ? 'bg-bnb-accent/5 border-r-4 border-r-bnb-accent' : ''
                  )}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/5 shrink-0">
                    <Image
                      src={conv.profile_picture_url || `https://ui-avatars.com/api/?name=${conv.name}`}
                      alt={conv.name}
                      width={48}
                      height={48}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-bold text-bnb-cream truncate">{conv.name}</p>
                    <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest truncate">{conv.business_name || 'Conversation'}</p>
                  </div>
                  {(conv.unread_count || 0) > 0 && (
                    <span className="min-w-5 h-5 px-1 rounded-full bg-bnb-accent text-white text-[10px] flex items-center justify-center">
                      {conv.unread_count}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        <div className={clsx('flex-1 flex flex-col bg-white/[0.01]', !selectedUser && !assistantMode ? 'hidden md:flex' : 'flex')}>
          {assistantMode ? (
            <>
              <div className="p-6 border-b border-white/5 flex items-center gap-4 bg-bnb-dark/40">
                <button onClick={() => setAssistantMode(false)} className="md:hidden p-2 text-bnb-silver"><ArrowLeft size={20} /></button>
                <h3 className="font-bold text-bnb-cream">Mira AI Assistant</h3>
                <button
                  onClick={handleClearChat}
                  className="ml-auto p-2 text-bnb-silver hover:text-red-400 transition-colors"
                  title="Clear conversation"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div ref={assistantMessagesContainerRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                {assistantMessages.length === 0 && (
                  <div className="text-sm text-bnb-silver/50">
                    Ask: `Find me stays under 120`, `Show my booking status`, or `Help me discover new places`.
                  </div>
                )}

                {assistantMessages.map((msg, i) => {
                  const isMe = msg.role === 'user';
                  return (
                    <div key={i} className={clsx('flex flex-col', isMe ? 'items-end' : 'items-start')}>
                      <div className={clsx('max-w-[75%] p-5 rounded-3xl text-sm whitespace-pre-line', isMe ? 'bg-bnb-accent text-bnb-cream rounded-tr-none' : 'bg-white/5 text-bnb-silver rounded-tl-none border border-white/5')}>
                        {msg.content}
                      </div>

                      {msg.actions && msg.actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2 max-w-[75%]">
                          {msg.actions.map((action, idx) => (
                            <Link key={`${action.href}-${idx}`} href={action.href} className="text-[11px] px-3 py-1.5 rounded-full bg-bnb-accent/20 text-bnb-accent border border-bnb-accent/30">
                              {action.label}
                            </Link>
                          ))}
                        </div>
                      )}

                      {msg.recommendations && msg.recommendations.length > 0 && (
                        <div className="mt-3 grid gap-2 w-full max-w-[75%]">
                          {msg.recommendations.slice(0, 3).map((room) => (
                            <Link key={room.id} href={`/rooms/${room.id}`} className="block p-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10">
                              <div className="text-bnb-cream text-sm font-semibold">{room.name}</div>
                              <div className="text-bnb-silver/60 text-xs">{room.address || 'Selected area'}</div>
                              <div className="text-bnb-accent text-xs mt-1">{room.currency || 'USD'} {room.price_per_night} / night</div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {msg.suggestions && msg.suggestions.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2 max-w-[75%]">
                          {msg.suggestions.map((s, idx) => (
                            <button key={idx} onClick={() => setNewMessage(s)} className="text-[10px] px-3 py-1 rounded-full bg-white/5 text-bnb-silver/70 border border-white/10">
                              {s}
                            </button>
                          ))}
                        </div>
                      )}

                      {msg.escalateToHuman && (
                        <Link href="/support" className="mt-2 text-[10px] text-bnb-accent font-bold uppercase tracking-widest">Contact human support</Link>
                      )}
                    </div>
                  );
                })}

                {assistantLoading && <div className="text-[10px] text-bnb-silver/40 uppercase tracking-widest">Mira is thinking...</div>}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleAssistantSend} className="p-8 bg-bnb-dark/40 border-t border-white/5">
                <div className="relative flex items-center gap-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Ask about properties, bookings, or travel recommendations..."
                    className="flex-1 bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm text-bnb-cream"
                  />
                  <button type="submit" className="h-14 w-14 rounded-2xl bg-bnb-accent flex items-center justify-center text-white">
                    <Send size={20} />
                  </button>
                </div>
              </form>
            </>
          ) : selectedUser ? (
            <>
              <div className="p-6 border-b border-white/5 flex items-center gap-4 bg-bnb-dark/40">
                <button onClick={() => setSelectedUser(null)} className="md:hidden p-2 text-bnb-silver"><ArrowLeft size={20} /></button>
                <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10">
                  <Image
                    src={selectedUser.profile_picture_url || `https://ui-avatars.com/api/?name=${selectedUser.name}`}
                    alt={selectedUser.name}
                    width={40}
                    height={40}
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
                <h3 className="font-bold text-bnb-cream">{selectedUser.name}</h3>
                <button
                  onClick={handleClearChat}
                  className="ml-auto p-2 text-bnb-silver hover:text-red-400 transition-colors"
                  title="Clear conversation"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div ref={userMessagesContainerRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                {messages.length === 0 ? (
                  <div className="text-sm text-bnb-silver/50">No messages yet. Start the conversation.</div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender_id === user?.id;
                    return (
                      <div key={msg.id} className={clsx('flex flex-col', isMe ? 'items-end' : 'items-start')}>
                        <div className={clsx('max-w-[70%] p-5 rounded-3xl text-sm font-medium', isMe ? 'bg-bnb-accent text-bnb-cream rounded-tr-none' : 'bg-white/5 text-bnb-silver rounded-tl-none border border-white/5')}>
                          {msg.content}
                        </div>
                        <div className="mt-1 text-[9px] text-bnb-silver/30">{format(new Date(msg.created_at), 'p')}</div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-8 bg-bnb-dark/40 border-t border-white/5">
                <div className="relative flex items-center gap-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm text-bnb-cream"
                  />
                  <button type="submit" className="h-14 w-14 rounded-2xl bg-bnb-accent flex items-center justify-center text-white">
                    <Send size={20} />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-20 space-y-6">
              <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center">
                <MessageSquare className="w-10 h-10 text-bnb-silver/10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-bnb-cream">Secure Chat</h2>
                <p className="text-bnb-silver/40 text-sm mt-2 max-w-xs">Select a conversation or switch to Mira AI Assistant.</p>
                {error && <p className="text-red-300 text-xs mt-3">{error}</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
