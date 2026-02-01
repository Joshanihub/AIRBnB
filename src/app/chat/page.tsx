'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';
import { Search, Send, User as UserIcon, MessageSquare, ChevronLeft, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { clsx } from 'clsx';
import { format } from 'date-fns';

export default function ChatPage() {
  const { user, token } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (token) {
      fetchConversations();
    }
  }, [token]);

  useEffect(() => {
    if (selectedUser) {
      fetchMessages(selectedUser.id);
      const interval = setInterval(() => fetchMessages(selectedUser.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser, token]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/v1/chat/conversations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Ensure we always set an array
      const data = Array.isArray(res.data) ? res.data : [];
      setConversations(data);
      setLoading(false);
    } catch (err: any) {
      console.error('Error fetching conversations:', err);
      if (err.response?.status === 404) {
        console.log('Chat endpoints not yet implemented - showing demo data');
        // Demo data for now
        setConversations([
          {
            id: 1,
            name: 'Sarah Johnson',
            business_name: 'Luxury Stays Ltd',
            profile_picture_url: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150'
          },
          {
            id: 2,
            name: 'Mike Chen',
            business_name: 'City Properties',
            profile_picture_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
          }
        ]);
      } else {
        // Ensure we always have an array even on other errors
        setConversations([]);
      }
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId: number) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/v1/chat/${otherUserId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Ensure we always set an array
      const data = Array.isArray(res.data) ? res.data : [];
      setMessages(data);
    } catch (err: any) {
      console.error('Error fetching messages:', err);
      if (err.response?.status === 404) {
        console.log('Chat messages endpoint not yet implemented - showing demo data');
        // Demo messages
        setMessages([
          {
            id: 1,
            sender_id: otherUserId,
            content: "Hi! I'm interested in booking your property.",
            created_at: new Date(Date.now() - 3600000).toISOString()
          },
          {
            id: 2,
            sender_id: user?.id || 1,
            content: "Hello! I'd be happy to help you with your booking. Which property are you interested in?",
            created_at: new Date(Date.now() - 1800000).toISOString()
          }
        ]);
      } else {
        // Ensure we always have an array even on other errors
        setMessages([]);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    // Add message locally for immediate feedback
    const newMsg = {
      id: messages.length + 1,
      sender_id: user?.id || 1,
      content: newMessage,
      created_at: new Date().toISOString(),
      is_read: false
    };
    setMessages([...messages, newMsg]);
    setNewMessage('');

    try {
      const res = await axios.post('http://localhost:5000/api/v1/chat/send', {
        receiver_id: selectedUser.id,
        content: newMessage
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Update with server response if successful
      setMessages(prev => prev.map(msg => 
        msg.id === newMsg.id ? { ...res.data, is_read: false } : msg
      ));
    } catch (err: any) {
      console.error('Error sending message:', err);
      if (err.response?.status !== 404) {
        // If it's not a 404, remove the message as it failed
        setMessages(prev => prev.filter(msg => msg.id !== newMsg.id));
      }
    }
  };

  const handleTyping = (value: string) => {
    setNewMessage(value);
    if (!isTyping && value.length > 0) {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 1000);
    }
  };

  return (
    <div className="min-h-screen bg-bnb-dark pt-24 pb-10 px-6 sm:px-10 lg:px-16">
      <div className="max-w-6xl mx-auto h-[80vh] flex glass-panel rounded-[40px] border-white/10 overflow-hidden shadow-2xl">

        {/* Sidebar */}
        <div className={clsx(
          "w-full md:w-80 border-r border-white/5 flex flex-col transition-all",
          selectedUser ? "hidden md:flex" : "flex"
        )}>
          <div className="p-8 border-b border-white/5">
            <h1 className="text-2xl font-bold text-bnb-cream tracking-tight mb-6">Messages</h1>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-bnb-silver/30" />
              <input
                type="text"
                placeholder="Search conversations..."
                className="w-full bg-white/5 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm text-bnb-cream focus:ring-1 focus:ring-bnb-accent/50 outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {conversations.length === 0 ? (
              <div className="p-10 text-center space-y-4">
                <MessageSquare className="w-10 h-10 text-bnb-silver/10 mx-auto" />
                <p className="text-xs font-bold text-bnb-silver/40 uppercase tracking-widest leading-relaxed">No conversations yet</p>
              </div>
            ) : (
              conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedUser(conv)}
                  className={clsx(
                    "w-full p-6 flex items-center gap-4 transition-all hover:bg-white/5 border-b border-white/5",
                    selectedUser?.id === conv.id ? "bg-bnb-accent/5 border-r-4 border-r-bnb-accent" : ""
                  )}
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/5 shrink-0">
                      <img src={conv.profile_picture_url || `https://ui-avatars.com/api/?name=${conv.name}`} alt={conv.name} />
                    </div>
                    <div className={clsx(
                      "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-bnb-dark",
                      onlineUsers.includes(conv.id) ? "bg-green-500" : "bg-bnb-silver/30"
                    )} />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="font-bold text-bnb-cream truncate">{conv.name}</p>
                    <p className="text-[10px] text-bnb-silver/40 font-bold uppercase tracking-widest truncate">{conv.business_name || 'Guest'}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={clsx(
          "flex-1 flex flex-col bg-white/[0.01]",
          !selectedUser ? "hidden md:flex" : "flex"
        )}>
          {selectedUser ? (
            <>
              {/* Chat Header */}
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-bnb-dark/40 backdrop-blur-xl">
                <div className="flex items-center gap-4">
                  <button onClick={() => setSelectedUser(null)} className="md:hidden p-2 text-bnb-silver">
                    <ArrowLeft size={20} />
                  </button>
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10">
                    <img src={selectedUser.profile_picture_url || `https://ui-avatars.com/api/?name=${selectedUser.name}`} alt={selectedUser.name} />
                  </div>
                  <div>
                    <h3 className="font-bold text-bnb-cream">{selectedUser.name}</h3>
                    <div className="flex items-center gap-2">
                      <div className={clsx(
                        "w-1.5 h-1.5 rounded-full",
                        onlineUsers.includes(selectedUser.id) ? "bg-green-500 animate-pulse" : "bg-bnb-silver/30"
                      )} />
                      <span className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">
                        {onlineUsers.includes(selectedUser.id) ? "Active Now" : "Offline"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
                {messages.map((msg, i) => {
                  const isMe = msg.sender_id === user?.id;
                  return (
                    <div key={i} className={clsx("flex flex-col", isMe ? "items-end" : "items-start")}>
                      <div className={clsx(
                        "max-w-[70%] p-5 rounded-3xl text-sm font-medium relative",
                        isMe ? "bg-bnb-accent text-bnb-cream rounded-tr-none" : "bg-white/5 text-bnb-silver rounded-tl-none border border-white/5"
                      )}>
                        {msg.content}
                        {isMe && (
                          <div className="absolute -bottom-1 -right-1">
                            <div className={clsx(
                              "w-2 h-2 rounded-full border-2 border-bnb-accent",
                              msg.is_read ? "bg-blue-500" : "bg-bnb-silver/30"
                            )} />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-2 px-2">
                        <span className="text-[9px] font-bold text-bnb-silver/20 uppercase tracking-widest">
                          {format(new Date(msg.created_at), 'p')}
                        </span>
                        {isMe && (
                          <span className="text-[8px] font-bold text-bnb-silver/20 uppercase tracking-widest">
                            {msg.is_read ? "Read" : "Delivered"}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
                
                {/* Typing Indicator */}
                {isTyping && (
                  <div className="flex items-center gap-2 px-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-bnb-silver/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-bnb-silver/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-bnb-silver/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                    <span className="text-[10px] font-bold text-bnb-silver/20 uppercase tracking-widest">typing...</span>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleSendMessage} className="p-8 bg-bnb-dark/40 border-t border-white/5">
                <div className="relative flex items-center gap-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => handleTyping(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 bg-white/5 border border-white/5 rounded-2xl px-6 py-4 text-sm text-bnb-cream focus:ring-2 focus:ring-bnb-accent/50 outline-none transition-all"
                  />
                  <button
                    type="submit"
                    className="h-14 w-14 rounded-2xl bg-bnb-accent flex items-center justify-center text-white shadow-xl shadow-bnb-accent/20 hover:scale-105 active:scale-95 transition-all"
                  >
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
                <p className="text-bnb-silver/40 text-sm mt-2 max-w-xs">Select a contact to discuss property details or coordinate your upcoming stay.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
