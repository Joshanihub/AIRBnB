'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, RotateCcw, ChevronDown, Bot } from 'lucide-react';
import { clsx } from 'clsx';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface RoomContext {
  title?: string;
  location?: string;
  price_per_night?: number;
  category?: string;
  amenities?: string[];
  capacity?: number;
}

interface AIChatbotProps {
  roomContext?: RoomContext;
}

const INITIAL_GREETING = "Hi! I'm your Hearth AI assistant 👋 I can help you with questions about properties, local attractions, M-Pesa payments, or anything else about your stay. How can I help?";

const QUICK_PROMPTS = [
  'How does M-Pesa payment work?',
  "What's the cancellation policy?",
  'Tell me about Nairobi',
  'How do I book a room?',
];

export function AIChatbot({ roomContext }: AIChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimised, setIsMinimised] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init',
      role: 'assistant',
      content: INITIAL_GREETING,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnread, setHasUnread] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (isOpen && !isMinimised) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 200);
      setHasUnread(false);
    }
  }, [isOpen, isMinimised, messages, scrollToBottom]);

  const sendMessage = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const historyForApi = [...messages, userMsg]
        .filter(m => m.id !== 'init')
        .slice(-10)
        .map(m => ({ role: m.role, content: m.content }));

      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyForApi,
          roomContext: roomContext ?? undefined,
        }),
      });

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: data.message || 'Sorry, I had trouble responding. Please try again.',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMsg]);

      // If chat is closed, mark unread
      if (!isOpen || isMinimised) setHasUnread(true);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: 'Something went wrong. Please check your connection and try again.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [messages, roomContext, isOpen, isMinimised, isLoading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: 'init-reset',
        role: 'assistant',
        content: INITIAL_GREETING,
        timestamp: new Date(),
      },
    ]);
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <>
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', damping: 24, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-[360px] sm:w-[400px] max-h-[80vh] flex flex-col rounded-[28px] overflow-hidden shadow-2xl border border-white/10 bg-bnb-dark/95 backdrop-blur-2xl"
            style={{ boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,90,31,0.1)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 bg-gradient-to-r from-bnb-accent/10 to-transparent shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-bnb-accent flex items-center justify-center shadow-lg shadow-bnb-accent/30">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-bnb-cream">Hearth AI</p>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                    <p className="text-[10px] text-bnb-silver/50 uppercase tracking-widest font-bold">Online</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleReset}
                  className="p-1.5 rounded-lg text-bnb-silver/40 hover:text-bnb-silver hover:bg-white/5 transition-all"
                  title="Reset conversation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsMinimised(!isMinimised)}
                  className="p-1.5 rounded-lg text-bnb-silver/40 hover:text-bnb-silver hover:bg-white/5 transition-all"
                >
                  <ChevronDown className={clsx('w-4 h-4 transition-transform', isMinimised && 'rotate-180')} />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-bnb-silver/40 hover:text-error hover:bg-error/10 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {!isMinimised && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  className="flex flex-col flex-1 overflow-hidden"
                >
                  {/* Room context banner */}
                  {roomContext?.title && (
                    <div className="px-4 py-2.5 bg-bnb-accent/5 border-b border-bnb-accent/10 text-[10px] text-bnb-accent/80 font-bold uppercase tracking-widest shrink-0">
                      Asking about: {roomContext.title}
                    </div>
                  )}

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 min-h-0 max-h-[380px]">
                    {messages.map(msg => (
                      <div
                        key={msg.id}
                        className={clsx('flex gap-2', msg.role === 'user' ? 'justify-end' : 'justify-start')}
                      >
                        {msg.role === 'assistant' && (
                          <div className="w-6 h-6 rounded-full bg-bnb-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                            <Bot className="w-3 h-3 text-bnb-accent" />
                          </div>
                        )}
                        <div className={clsx('max-w-[80%] space-y-1')}>
                          <div
                            className={clsx(
                              'px-4 py-2.5 rounded-2xl text-sm leading-relaxed',
                              msg.role === 'user'
                                ? 'bg-bnb-accent text-white rounded-br-sm'
                                : 'bg-white/5 text-bnb-cream/90 border border-white/5 rounded-bl-sm',
                            )}
                          >
                            {msg.content}
                          </div>
                          <p className={clsx('text-[9px] text-bnb-silver/30 font-medium', msg.role === 'user' ? 'text-right' : 'text-left')}>
                            {formatTime(msg.timestamp)}
                          </p>
                        </div>
                      </div>
                    ))}

                    {/* Typing indicator */}
                    {isLoading && (
                      <div className="flex gap-2 justify-start">
                        <div className="w-6 h-6 rounded-full bg-bnb-accent/20 flex items-center justify-center shrink-0">
                          <Bot className="w-3 h-3 text-bnb-accent" />
                        </div>
                        <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white/5 border border-white/5 flex items-center gap-1">
                          {[0, 1, 2].map(i => (
                            <div
                              key={i}
                              className="w-1.5 h-1.5 rounded-full bg-bnb-silver/40 animate-bounce"
                              style={{ animationDelay: `${i * 0.15}s` }}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Quick prompts */}
                  {messages.length <= 1 && (
                    <div className="px-4 pb-2 shrink-0">
                      <p className="text-[9px] font-bold text-bnb-silver/30 uppercase tracking-widest mb-2">Quick questions</p>
                      <div className="flex flex-wrap gap-1.5">
                        {QUICK_PROMPTS.map(q => (
                          <button
                            key={q}
                            onClick={() => sendMessage(q)}
                            className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10px] text-bnb-silver/60 hover:text-bnb-accent hover:border-bnb-accent/30 hover:bg-bnb-accent/5 transition-all font-medium"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Input */}
                  <div className="px-4 py-3 border-t border-white/5 shrink-0">
                    <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2 focus-within:border-bnb-accent/40 transition-colors">
                      <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask anything about your stay..."
                        className="flex-1 bg-transparent text-sm text-bnb-cream placeholder:text-bnb-silver/30 outline-none"
                        disabled={isLoading}
                        aria-label="Chat message input"
                      />
                      <button
                        onClick={() => sendMessage(input)}
                        disabled={!input.trim() || isLoading}
                        className="w-8 h-8 rounded-xl bg-bnb-accent flex items-center justify-center text-white disabled:opacity-40 hover:bg-bnb-accent/90 transition-all shrink-0"
                        aria-label="Send message"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[9px] text-bnb-silver/20 text-center mt-1.5 font-medium">
                      Powered by Hearth AI · Responses may not always be accurate
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Trigger Button */}
      <motion.button
        onClick={() => {
          setIsOpen(prev => !prev);
          setHasUnread(false);
          setIsMinimised(false);
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-bnb-accent text-white shadow-2xl shadow-bnb-accent/40 flex items-center justify-center transition-all"
        aria-label={isOpen ? 'Close AI chat' : 'Open AI chat assistant'}
        style={{ boxShadow: '0 12px 40px rgba(255, 90, 31, 0.45)' }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <X className="w-5 h-5" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <Sparkles className="w-5 h-5" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unread badge */}
        {hasUnread && !isOpen && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-error text-white text-[9px] font-bold flex items-center justify-center">
            1
          </span>
        )}
      </motion.button>
    </>
  );
}
