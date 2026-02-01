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
      setConversations(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages = async (otherUserId: number) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/v1/chat/${otherUserId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    try {
      const res = await axios.post('http://localhost:5000/api/v1/chat/send', {
        receiver_id: selectedUser.id,
        content: newMessage
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages([...messages, res.data]);
      setNewMessage('');
    } catch (err) {
      console.error(err);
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
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/5 shrink-0">
                    <img src={conv.profile_picture_url || `https://ui-avatars.com/api/?name=${conv.name}`} alt={conv.name} />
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
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] font-bold text-bnb-silver/40 uppercase tracking-widest">Active Now</span>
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
                        "max-w-[70%] p-5 rounded-3xl text-sm font-medium",
                        isMe ? "bg-bnb-accent text-bnb-cream rounded-tr-none" : "bg-white/5 text-bnb-silver rounded-tl-none border border-white/5"
                      )}>
                        {msg.content}
                      </div>
                      <span className="text-[9px] font-bold text-bnb-silver/20 uppercase tracking-widest mt-2 px-2">
                        {format(new Date(msg.created_at), 'p')}
                      </span>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleSendMessage} className="p-8 bg-bnb-dark/40 border-t border-white/5">
                <div className="relative flex items-center gap-4">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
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
