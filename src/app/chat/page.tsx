'use client';

import React, { useEffect, useRef, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';
import { Search, Send, MessageSquare, ArrowLeft } from 'lucide-react';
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
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (token) fetchConversations();
  }, [token]);

  useEffect(() => {
    if (selectedUser && token) {
      fetchMessages(selectedUser.id);
      const interval = setInterval(() => fetchMessages(selectedUser.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser, token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, assistantMessages]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${apiBaseUrl}/chat/conversations`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = Array.isArray(res.data) ? res.data : [];
      setConversations(data);
      setError('');

      const requestedUserId = Number(searchParams?.get('user'));
      if (requestedUserId) {
        const matched = data.find((c: Conversation) => c.id === requestedUserId);
        setSelectedUser(
          matched || {
            id: requestedUserId,
            name: `User #${requestedUserId}`,
            business_name: 'Direct conversation'
          }
        );
      }
    } catch (err: any) {
      setConversations([]);
      setError(err?.response?.data?.message || 'Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId: number) => {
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

      const res = await axios.post(
        `${apiBaseUrl}/intelligence/assistant/chat`,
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
          recommendations: res.data?.recommendations || [],
          escalateToHuman: !!res.data?.escalateToHuman
        }
      ]);
    } catch {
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
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm text-bnb-cream"
                disabled
              />
            </div>
          </div>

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
            ) : conversations.length === 0 ? (
              <div className="p-10 text-center space-y-4">
                <MessageSquare className="w-10 h-10 text-bnb-silver/10 mx-auto" />
                <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest">No conversations yet</p>
                <Link href="/rooms" className="inline-block text-xs text-bnb-accent underline">Browse stays and start a chat</Link>
              </div>
            ) : (
              conversations.map((conv) => (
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
                    <img src={conv.profile_picture_url || `https://ui-avatars.com/api/?name=${conv.name}`} alt={conv.name} />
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
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                {assistantMessages.length === 0 && (
                  <div className="text-sm text-bnb-silver/50">
                    Ask: `Find me stays under 120`, `Show my booking status`, or `Help me upgrade plan`.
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
                    placeholder="Ask Mira anything about stays, pricing, or booking choices..."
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
                  <img src={selectedUser.profile_picture_url || `https://ui-avatars.com/api/?name=${selectedUser.name}`} alt={selectedUser.name} />
                </div>
                <h3 className="font-bold text-bnb-cream">{selectedUser.name}</h3>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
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
