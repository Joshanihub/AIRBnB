"use client";

import React, { useState, useEffect, useRef } from 'react';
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
  MapPin,
  Calendar,
  Clock,
  Check,
  CheckCheck,
  User,
  Home,
  Camera,
  FileText,
  Download,
  Reply,
  Forward,
  Trash2,
  Archive,
  Flag,
  Blocks as Block,
  ChevronDown,
  X,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { designTokens } from '@/tokens/design-tokens';

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: Date;
  type: 'text' | 'image' | 'file' | 'location' | 'booking';
  status: 'sending' | 'sent' | 'delivered' | 'read';
  attachments?: {
    type: 'image' | 'file';
    url: string;
    name: string;
    size: number;
  }[];
  metadata?: {
    bookingId?: string;
    propertyTitle?: string;
    checkIn?: string;
    checkOut?: string;
  };
}

interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar: string;
  participantRole: 'host' | 'guest' | 'support';
  lastMessage: Message;
  unreadCount: number;
  isOnline: boolean;
  isTyping: boolean;
  property?: {
    id: string;
    title: string;
    image: string;
  };
  booking?: {
    id: string;
    checkIn: string;
    checkOut: string;
    status: 'upcoming' | 'active' | 'completed';
  };
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
}

const mockConversations: Conversation[] = [
  {
    id: '1',
    participantId: 'host1',
    participantName: 'Sarah Johnson',
    participantAvatar: '/api/placeholder/40/40',
    participantRole: 'host',
    lastMessage: {
      id: 'msg1',
      conversationId: '1',
      senderId: 'host1',
      senderName: 'Sarah Johnson',
      senderAvatar: '/api/placeholder/40/40',
      content: 'Welcome to our beachfront villa! Let me know if you have any questions about your upcoming stay.',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      type: 'text',
      status: 'read'
    },
    unreadCount: 2,
    isOnline: true,
    isTyping: false,
    property: {
      id: 'prop1',
      title: 'Luxury Beachfront Villa with Private Pool',
      image: '/api/placeholder/60/60'
    },
    booking: {
      id: 'booking1',
      checkIn: '2024-03-15',
      checkOut: '2024-03-18',
      status: 'upcoming'
    },
    tags: ['booking', 'upcoming'],
    isPinned: true,
    isArchived: false
  },
  {
    id: '2',
    participantId: 'guest1',
    participantName: 'Mike Chen',
    participantAvatar: '/api/placeholder/40/41',
    participantRole: 'guest',
    lastMessage: {
      id: 'msg2',
      conversationId: '2',
      senderId: 'guest1',
      senderName: 'Mike Chen',
      senderAvatar: '/api/placeholder/40/41',
      content: 'Thanks for the quick response! Looking forward to my stay.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      type: 'text',
      status: 'read'
    },
    unreadCount: 0,
    isOnline: false,
    isTyping: false,
    property: {
      id: 'prop2',
      title: 'Cozy Downtown Loft with City Views',
      image: '/api/placeholder/60/61'
    },
    booking: {
      id: 'booking2',
      checkIn: '2024-03-20',
      checkOut: '2024-03-22',
      status: 'upcoming'
    },
    tags: ['booking'],
    isPinned: false,
    isArchived: false
  }
];

const mockMessages: Message[] = [
  {
    id: 'msg1',
    conversationId: '1',
    senderId: 'host1',
    senderName: 'Sarah Johnson',
    senderAvatar: '/api/placeholder/40/40',
    content: 'Hi! I wanted to personally welcome you to our beachfront villa. The property is all set for your arrival.',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    type: 'text',
    status: 'read'
  },
  {
    id: 'msg2',
    conversationId: '1',
    senderId: 'current',
    senderName: 'You',
    senderAvatar: '/api/placeholder/40/42',
    content: 'Thank you! We\'re really excited about our stay. Do you have any recommendations for local restaurants?',
    timestamp: new Date(Date.now() - 1000 * 60 * 25),
    type: 'text',
    status: 'read'
  },
  {
    id: 'msg3',
    conversationId: '1',
    senderId: 'host1',
    senderName: 'Sarah Johnson',
    senderAvatar: '/api/placeholder/40/40',
    content: 'Absolutely! There\'s a wonderful seafood restaurant called "The Ocean Grill" just 5 minutes walk away. I\'ll send you a list of my favorite spots.',
    timestamp: new Date(Date.now() - 1000 * 60 * 20),
    type: 'text',
    status: 'read'
  },
  {
    id: 'msg4',
    conversationId: '1',
    senderId: 'host1',
    senderName: 'Sarah Johnson',
    senderAvatar: '/api/placeholder/40/40',
    content: 'Here\'s the local guide I mentioned:',
    timestamp: new Date(Date.now() - 1000 * 60 * 15),
    type: 'file',
    status: 'read',
    attachments: [{
      type: 'file',
      url: '/api/local-guide.pdf',
      name: 'Local-Guide.pdf',
      size: 2048576
    }]
  },
  {
    id: 'msg5',
    conversationId: '1',
    senderId: 'host1',
    senderName: 'Sarah Johnson',
    senderAvatar: '/api/placeholder/40/40',
    content: 'Welcome to our beachfront villa! Let me know if you have any questions about your upcoming stay.',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    type: 'text',
    status: 'read'
  }
];

export default function MessagingPage() {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(mockConversations[0]);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'bookings' | 'support'>('all');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;

    const message: Message = {
      id: `msg_${Date.now()}`,
      conversationId: selectedConversation.id,
      senderId: 'current',
      senderName: 'You',
      senderAvatar: '/api/placeholder/40/42',
      content: newMessage,
      timestamp: new Date(),
      type: 'text',
      status: 'sending'
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');

    // Simulate message sending
    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.id === message.id ? { ...msg, status: 'sent' } : msg
      ));
    }, 500);

    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.id === message.id ? { ...msg, status: 'delivered' } : msg
      ));
    }, 1000);

    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.id === message.id ? { ...msg, status: 'read' } : msg
      ));
    }, 1500);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || !selectedConversation) return;

    Array.from(files).forEach(file => {
      const message: Message = {
        id: `msg_${Date.now()}_${Math.random()}`,
        conversationId: selectedConversation.id,
        senderId: 'current',
        senderName: 'You',
        senderAvatar: '/api/placeholder/40/42',
        content: `Shared a file: ${file.name}`,
        timestamp: new Date(),
        type: 'file',
        status: 'sending',
        attachments: [{
          type: file.type.startsWith('image/') ? 'image' : 'file',
          url: URL.createObjectURL(file),
          name: file.name,
          size: file.size
        }]
      };

      setMessages(prev => [...prev, message]);
    });
  };

  const formatTimestamp = (date: Date) => {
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
    const matchesSearch = conv.participantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         conv.property?.title.toLowerCase().includes(searchTerm.toLowerCase());
    
    switch (filterType) {
      case 'unread':
        return matchesSearch && conv.unreadCount > 0;
      case 'bookings':
        return matchesSearch && conv.booking !== undefined;
      case 'support':
        return matchesSearch && conv.participantRole === 'support';
      default:
        return matchesSearch;
    }
  });

  const MessageStatusIcon = ({ status }: { status: Message['status'] }) => {
    switch (status) {
      case 'sending':
        return <Clock className="w-3 h-3 text-bnb-silver" />;
      case 'sent':
        return <Check className="w-3 h-3 text-bnb-silver" />;
      case 'delivered':
        return <CheckCheck className="w-3 h-3 text-bnb-silver" />;
      case 'read':
        return <CheckCheck className="w-3 h-3 text-blue-400" />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen bg-bnb-dark text-bnb-cream flex">
      {/* Conversations Sidebar */}
      <div className="w-80 border-r border-bnb-silver/20 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-bnb-silver/20">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-bnb-cream">Messages</h2>
            <Button variant="ghost" size="sm">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={Search}
                className="text-sm"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAttachments(!showAttachments)}
            >
              <Filter className="w-4 h-4" />
            </Button>
          </div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mt-3">
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'bookings', label: 'Bookings' },
              { id: 'support', label: 'Support' }
            ].map(filter => (
              <Button
                key={filter.id}
                variant={filterType === filter.id ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setFilterType(filter.id as any)}
                className="text-xs"
              >
                {filter.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          <AnimatePresence>
            {filteredConversations.map((conversation, index) => (
              <motion.div
                key={conversation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedConversation(conversation)}
                className={`
                  p-4 border-b border-bnb-silver/10 cursor-pointer transition-colors
                  hover:bg-bnb-glass/50
                  ${selectedConversation?.id === conversation.id ? 'bg-bnb-accent/10' : ''}
                `}
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                    <Avatar
                      src={conversation.participantAvatar}
                      alt={conversation.participantName}
                      size="md"
                    />
                    {conversation.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-bnb-dark"></div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-bnb-cream truncate">
                          {conversation.participantName}
                        </h3>
                        {conversation.participantRole === 'host' && (
                          <Badge variant="warning" size="sm">Host</Badge>
                        )}
                        {conversation.isPinned && (
                          <Star className="w-3 h-3 text-yellow-400 fill-current" />
                        )}
                      </div>
                      <span className="text-xs text-bnb-silver">
                        {formatTimestamp(conversation.lastMessage.timestamp)}
                      </span>
                    </div>
                    
                    {conversation.property && (
                      <div className="flex items-center gap-1 text-xs text-bnb-silver mb-1">
                        <Home className="w-3 h-3" />
                        <span className="truncate">{conversation.property.title}</span>
                      </div>
                    )}
                    
                    <p className="text-sm text-bnb-silver truncate mb-2">
                      {conversation.lastMessage.content}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1">
                        {conversation.tags.map(tag => (
                          <Badge key={tag} variant="secondary" size="xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      
                      {conversation.unreadCount > 0 && (
                        <Badge variant="primary" size="sm">
                          {conversation.unreadCount}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Chat Area */}
      {selectedConversation ? (
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-bnb-silver/20 bg-bnb-glass/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar
                    src={selectedConversation.participantAvatar}
                    alt={selectedConversation.participantName}
                    size="md"
                  />
                  {selectedConversation.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-bnb-dark"></div>
                  )}
                </div>
                
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-bnb-cream">
                      {selectedConversation.participantName}
                    </h3>
                    {selectedConversation.participantRole === 'host' && (
                      <Badge variant="warning" size="sm">Host</Badge>
                    )}
                  </div>
                  
                  {selectedConversation.property && (
                    <p className="text-sm text-bnb-silver">
                      {selectedConversation.property.title}
                    </p>
                  )}
                  
                  <p className="text-xs text-bnb-silver">
                    {selectedConversation.isOnline ? 'Online' : 'Offline'}
                    {selectedConversation.isTyping && ' • Typing...'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm">
                  <Phone className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Video className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence>
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                  className={`
                    flex ${message.senderId === 'current' ? 'justify-end' : 'justify-start'}
                  `}
                >
                  <div className={`
                    max-w-xs lg:max-w-md
                    ${message.senderId === 'current' ? 'order-2' : 'order-1'}
                  `}>
                    <div className="flex items-end gap-2 mb-1">
                      {message.senderId !== 'current' && (
                        <Avatar
                          src={message.senderAvatar}
                          alt={message.senderName}
                          size="sm"
                          className="order-1"
                        />
                      )}
                      <div className={`
                        px-4 py-2 rounded-2xl
                        ${message.senderId === 'current' 
                          ? 'bg-bnb-accent text-white order-2' 
                          : 'bg-bnb-glass text-bnb-cream order-2'
                        }
                      `}>
                        {message.type === 'text' && (
                          <p className="text-sm">{message.content}</p>
                        )}
                        
                        {message.type === 'file' && message.attachments && (
                          <div className="space-y-2">
                            {message.attachments.map((attachment, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                {attachment.type === 'image' ? (
                                  <Camera className="w-4 h-4" />
                                ) : (
                                  <FileText className="w-4 h-4" />
                                )}
                                <span className="text-sm">{attachment.name}</span>
                                <Button variant="ghost" size="sm">
                                  <Download className="w-3 h-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className={`
                      flex items-center gap-1 text-xs text-bnb-silver
                      ${message.senderId === 'current' ? 'justify-end' : 'justify-start'}
                    `}>
                      <span>{formatTimestamp(message.timestamp)}</span>
                      {message.senderId === 'current' && (
                        <MessageStatusIcon status={message.status} />
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 border-t border-bnb-silver/20 bg-bnb-glass/50">
            <div className="flex items-end gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                multiple
                accept="image/*,.pdf,.doc,.docx"
              />
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              >
                <Smile className="w-4 h-4" />
              </Button>
              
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
                disabled={!newMessage.trim()}
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 bg-bnb-glass rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-bnb-silver" />
            </div>
            <h3 className="text-xl font-semibold text-bnb-cream mb-2">Select a conversation</h3>
            <p className="text-bnb-silver">Choose a conversation from the sidebar to start messaging</p>
          </div>
        </div>
      )}
    </div>
  );
}
