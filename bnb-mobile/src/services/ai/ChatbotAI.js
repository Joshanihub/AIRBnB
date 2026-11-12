/**
 * AI Chatbot - World-class conversational AI for customer support
 * Natural language processing, intent recognition, and automated responses
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import {
  Send,
  Mic,
  MicOff,
  Bot,
  User,
  CheckCircle,
  AlertCircle,
  Info,
  ChevronRight,
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Phone,
  Calendar,
  CreditCard,
  MapPin,
} from 'lucide-react-native';

// =============================================================================
// CHATBOT CONTEXT
// =============================================================================
const ChatbotContext = createContext();

// =============================================================================
// CHATBOT TYPES
// =============================================================================
export const MESSAGE_TYPES = {
  USER: 'user',
  BOT: 'bot',
  SYSTEM: 'system',
};

export const INTENT_TYPES = {
  BOOKING: 'booking',
  PAYMENT: 'payment',
  PROPERTY_INFO: 'property_info',
  SUPPORT: 'support',
  GENERAL: 'general',
  PRICING: 'pricing',
  AVAILABILITY: 'availability',
  CANCELLATION: 'cancellation',
  AMENITIES: 'amenities',
  LOCATION: 'location',
  REVIEWS: 'reviews',
  CONTACT_HOST: 'contact_host',
};

export const RESPONSE_TYPES = {
  TEXT: 'text',
  QUICK_REPLIES: 'quick_replies',
  CAROUSEL: 'carousel',
  FORM: 'form',
  LIST: 'list',
  IMAGE: 'image',
  ACTION: 'action',
};

// =============================================================================
// CHATBOT REDUCER
// =============================================================================
const chatbotReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
      };
    
    case 'SET_TYPING':
      return {
        ...state,
        isTyping: action.payload,
      };
    
    case 'SET_SESSION_ID':
      return {
        ...state,
        sessionId: action.payload,
      };
    
    case 'SET_CONTEXT':
      return {
        ...state,
        context: { ...state.context, ...action.payload },
      };
    
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    
    case 'CLEAR_MESSAGES':
      return {
        ...state,
        messages: [],
      };
    
    default:
      return state;
  }
};

// =============================================================================
// CHATBOT PROVIDER
// =============================================================================
export const ChatbotProvider = ({ children }) => {
  const [state, dispatch] = useReducer(chatbotReducer, {
    messages: [],
    isTyping: false,
    sessionId: null,
    context: {
      userId: null,
      propertyId: null,
      bookingId: null,
      intent: null,
      entities: {},
      conversationStage: 'greeting',
    },
    settings: {
      enableVoice: true,
      enableQuickActions: true,
      enableSuggestions: true,
      language: 'en',
      personality: 'friendly',
    },
    error: null,
  });

  // Initialize chatbot
  const initializeChatbot = useCallback(async () => {
    try {
      const sessionId = generateSessionId();
      dispatch({ type: 'SET_SESSION_ID', payload: sessionId });
      
      // Send welcome message
      const welcomeMessage = {
        id: Date.now().toString(),
        type: MESSAGE_TYPES.BOT,
        content: getWelcomeMessage(),
        timestamp: Date.now(),
        responseType: RESPONSE_TYPES.TEXT,
      };
      
      dispatch({ type: 'ADD_MESSAGE', payload: welcomeMessage });
      
      // Add quick actions
      setTimeout(() => {
        const quickActionsMessage = {
          id: (Date.now() + 1).toString(),
          type: MESSAGE_TYPES.BOT,
          content: 'How can I help you today?',
          timestamp: Date.now(),
          responseType: RESPONSE_TYPES.QUICK_REPLIES,
          quickReplies: [
            { id: '1', text: 'Find a property', action: 'search' },
            { id: '2', text: 'Check availability', action: 'availability' },
            { id: '3', text: 'Pricing info', action: 'pricing' },
            { id: '4', text: 'Contact support', action: 'support' },
          ],
        };
        
        dispatch({ type: 'ADD_MESSAGE', payload: quickActionsMessage });
      }, 1000);
    } catch (error) {
      console.error('Error initializing chatbot:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  }, []);

  // Process user message
  const processMessage = useCallback(async (message) => {
    try {
      dispatch({ type: 'SET_TYPING', payload: true });
      
      // Add user message
      const userMessage = {
        id: Date.now().toString(),
        type: MESSAGE_TYPES.USER,
        content: message,
        timestamp: Date.now(),
        responseType: RESPONSE_TYPES.TEXT,
      };
      
      dispatch({ type: 'ADD_MESSAGE', payload: userMessage });
      
      // Process message with AI
      const response = await processWithAI(message);
      
      // Add bot response
      const botMessage = {
        id: (Date.now() + 1).toString(),
        type: MESSAGE_TYPES.BOT,
        content: response.content,
        timestamp: Date.now(),
        responseType: response.type,
        ...response.data,
      };
      
      dispatch({ type: 'ADD_MESSAGE', payload: botMessage });
      
      // Update context
      dispatch({ type: 'SET_CONTEXT', payload: response.context });
      
    } catch (error) {
      console.error('Error processing message:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_TYPING', payload: false });
    }
  }, []);

  // Process with AI
  const processWithAI = useCallback(async (message) => {
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Intent recognition
    const intent = recognizeIntent(message);
    const entities = extractEntities(message);
    
    // Generate response based on intent
    switch (intent) {
      case INTENT_TYPES.BOOKING:
        return handleBookingIntent(message, entities);
      case INTENT_TYPES.PAYMENT:
        return handlePaymentIntent(message, entities);
      case INTENT_TYPES.PROPERTY_INFO:
        return handlePropertyInfoIntent(message, entities);
      case INTENT_TYPES.PRICING:
        return handlePricingIntent(message, entities);
      case INTENT_TYPES.AVAILABILITY:
        return handleAvailabilityIntent(message, entities);
      case INTENT_TYPES.SUPPORT:
        return handleSupportIntent(message, entities);
      case INTENT_TYPES.CANCELLATION:
        return handleCancellationIntent(message, entities);
      case INTENT_TYPES.AMENITIES:
        return handleAmenitiesIntent(message, entities);
      case INTENT_TYPES.LOCATION:
        return handleLocationIntent(message, entities);
      case INTENT_TYPES.REVIEWS:
        return handleReviewsIntent(message, entities);
      case INTENT_TYPES.CONTACT_HOST:
        return handleContactHostIntent(message, entities);
      default:
        return handleGeneralIntent(message, entities);
    }
  }, []);

  // Intent recognition
  const recognizeIntent = (message) => {
    const lowerMessage = message.toLowerCase();
    
    // Keyword-based intent recognition
    if (lowerMessage.includes('book') || lowerMessage.includes('reserve') || lowerMessage.includes('booking')) {
      return INTENT_TYPES.BOOKING;
    }
    if (lowerMessage.includes('pay') || lowerMessage.includes('payment') || lowerMessage.includes('cost')) {
      return INTENT_TYPES.PAYMENT;
    }
    if (lowerMessage.includes('price') || lowerMessage.includes('pricing') || lowerMessage.includes('rate')) {
      return INTENT_TYPES.PRICING;
    }
    if (lowerMessage.includes('available') || lowerMessage.includes('availability') || lowerMessage.includes('dates')) {
      return INTENT_TYPES.AVAILABILITY;
    }
    if (lowerMessage.includes('cancel') || lowerMessage.includes('refund') || lowerMessage.includes('cancellation')) {
      return INTENT_TYPES.CANCELLATION;
    }
    if (lowerMessage.includes('amenit') || lowerMessage.includes('facilities') || lowerMessage.includes('features')) {
      return INTENT_TYPES.AMENITIES;
    }
    if (lowerMessage.includes('location') || lowerMessage.includes('address') || lowerMessage.includes('where')) {
      return INTENT_TYPES.LOCATION;
    }
    if (lowerMessage.includes('review') || lowerMessage.includes('rating') || lowerMessage.includes('feedback')) {
      return INTENT_TYPES.REVIEWS;
    }
    if (lowerMessage.includes('host') || lowerMessage.includes('owner') || lowerMessage.includes('contact')) {
      return INTENT_TYPES.CONTACT_HOST;
    }
    if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('issue')) {
      return INTENT_TYPES.SUPPORT;
    }
    if (lowerMessage.includes('property') || lowerMessage.includes('room') || lowerMessage.includes('house')) {
      return INTENT_TYPES.PROPERTY_INFO;
    }
    
    return INTENT_TYPES.GENERAL;
  };

  // Entity extraction
  const extractEntities = (message) => {
    const entities = {};
    
    // Extract dates
    const dateRegex = /\b(\d{1,2}\/\d{1,2}\/\d{4}|\d{1,2}-\d{1,2}-\d{4}|\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},?\s+\d{4})\b/gi;
    const dates = message.match(dateRegex);
    if (dates) {
      entities.dates = dates;
    }
    
    // Extract numbers (prices, guests, etc.)
    const numberRegex = /\b\d+(?:\.\d+)?\b/g;
    const numbers = message.match(numberRegex);
    if (numbers) {
      entities.numbers = numbers.map(Number);
    }
    
    // Extract locations
    const locationRegex = /\b(?:in|at|near)\s+([A-Za-z\s]+)\b/gi;
    const locations = message.match(locationRegex);
    if (locations) {
      entities.locations = locations;
    }
    
    return entities;
  };

  // Intent handlers
  const handleBookingIntent = (message, entities) => {
    return {
      content: "I can help you with booking! Let me gather some information first.",
      type: RESPONSE_TYPES.FORM,
      data: {
        form: {
          title: 'Booking Information',
          fields: [
            { key: 'checkIn', label: 'Check-in Date', type: 'date', required: true },
            { key: 'checkOut', label: 'Check-out Date', type: 'date', required: true },
            { key: 'guests', label: 'Number of Guests', type: 'number', required: true },
            { key: 'propertyId', label: 'Property ID', type: 'text', required: true },
          ],
          submitText: 'Check Availability',
        },
      },
      context: { intent: INTENT_TYPES.BOOKING, entities },
    };
  };

  const handlePaymentIntent = (message, entities) => {
    return {
      content: "I can help you with payment information. What would you like to know?",
      type: RESPONSE_TYPES.QUICK_REPLIES,
      data: {
        quickReplies: [
          { id: '1', text: 'Payment Methods', action: 'payment_methods' },
          { id: '2', text: 'Refund Policy', action: 'refund_policy' },
          { id: '3', text: 'Payment Issues', action: 'payment_issues' },
          { id: '4', text: 'Billing Questions', action: 'billing' },
        ],
      },
      context: { intent: INTENT_TYPES.PAYMENT, entities },
    };
  };

  const handlePricingIntent = (message, entities) => {
    return {
      content: "I'd be happy to help you with pricing! Our properties range from $50 to $500 per night depending on location, amenities, and season.",
      type: RESPONSE_TYPES.CAROUSEL,
      data: {
        items: [
          {
            id: '1',
            title: 'Budget Options',
            subtitle: '$50 - $100 per night',
            description: 'Perfect for budget travelers',
            image: 'https://example.com/budget.jpg',
            action: 'view_budget',
          },
          {
            id: '2',
            title: 'Mid-Range Options',
            subtitle: '$100 - $250 per night',
            description: 'Great value with good amenities',
            image: 'https://example.com/midrange.jpg',
            action: 'view_midrange',
          },
          {
            id: '3',
            title: 'Premium Options',
            subtitle: '$250 - $500 per night',
            description: 'Luxury properties with premium features',
            image: 'https://example.com/premium.jpg',
            action: 'view_premium',
          },
        ],
      },
      context: { intent: INTENT_TYPES.PRICING, entities },
    };
  };

  const handleAvailabilityIntent = (message, entities) => {
    return {
      content: "To check availability, I'll need some information from you.",
      type: RESPONSE_TYPES.FORM,
      data: {
        form: {
          title: 'Availability Check',
          fields: [
            { key: 'propertyId', label: 'Property ID or Name', type: 'text', required: true },
            { key: 'checkIn', label: 'Check-in Date', type: 'date', required: true },
            { key: 'checkOut', label: 'Check-out Date', type: 'date', required: true },
          ],
          submitText: 'Check Availability',
        },
      },
      context: { intent: INTENT_TYPES.AVAILABILITY, entities },
    };
  };

  const handleSupportIntent = (message, entities) => {
    return {
      content: "I'm here to help! What kind of support do you need?",
      type: RESPONSE_TYPES.LIST,
      data: {
        items: [
          {
            id: '1',
            title: 'Booking Issues',
            subtitle: 'Problems with reservations',
            icon: 'Calendar',
            action: 'booking_support',
          },
          {
            id: '2',
            title: 'Payment Problems',
            subtitle: 'Payment and billing issues',
            icon: 'CreditCard',
            action: 'payment_support',
          },
          {
            id: '3',
            title: 'Account Help',
            subtitle: 'Login and account issues',
            icon: 'User',
            action: 'account_support',
          },
          {
            id: '4',
            title: 'Technical Support',
            subtitle: 'App and website problems',
            icon: 'Bot',
            action: 'technical_support',
          },
        ],
      },
      context: { intent: INTENT_TYPES.SUPPORT, entities },
    };
  };

  const handleGeneralIntent = (message, entities) => {
    return {
      content: "I'm here to help! You can ask me about:\n\n• Property information\n• Booking and availability\n• Pricing and payments\n• Amenities and features\n• Location and directions\n• Reviews and ratings\n• Contact hosts\n• Customer support\n\nWhat would you like to know?",
      type: RESPONSE_TYPES.TEXT,
      context: { intent: INTENT_TYPES.GENERAL, entities },
    };
  };

  // Other intent handlers...
  const handlePropertyInfoIntent = (message, entities) => ({
    content: "I can provide detailed information about our properties. What specific property would you like to know about?",
    type: RESPONSE_TYPES.TEXT,
    context: { intent: INTENT_TYPES.PROPERTY_INFO, entities },
  });

  const handleCancellationIntent = (message, entities) => ({
    content: "I understand you need help with cancellation. Our cancellation policy allows free cancellation up to 24 hours before check-in. After that, a 50% fee applies. Would you like me to help you with a specific cancellation?",
    type: RESPONSE_TYPES.QUICK_REPLIES,
    data: {
      quickReplies: [
        { id: '1', text: 'Cancel Booking', action: 'cancel_booking' },
        { id: '2', text: 'Refund Status', action: 'refund_status' },
        { id: '3', text: 'Policy Details', action: 'cancellation_policy' },
      ],
    },
    context: { intent: INTENT_TYPES.CANCELLATION, entities },
  });

  const handleAmenitiesIntent = (message, entities) => ({
    content: "Our properties come with a variety of amenities! Most include:\n\n• Free WiFi\n• Kitchen facilities\n• Air conditioning\n• Free parking\n• TV and entertainment\n• Fresh linens and towels\n• Basic toiletries\n\nWould you like to know about specific amenities for a particular property?",
    type: RESPONSE_TYPES.TEXT,
    context: { intent: INTENT_TYPES.AMENITIES, entities },
  });

  const handleLocationIntent = (message, entities) => ({
    content: "I can help you with location information! Our properties are located in prime areas with easy access to:\n\n• Public transportation\n• Restaurants and cafes\n• Shopping centers\n• Tourist attractions\n• Business districts\n\nWhat specific location information do you need?",
    type: RESPONSE_TYPES.TEXT,
    context: { intent: INTENT_TYPES.LOCATION, entities },
  });

  const handleReviewsIntent = (message, entities) => ({
    content: "Our properties have excellent reviews! Average rating is 4.5/5 stars based on 10,000+ reviews. Guests particularly love:\n\n• Cleanliness (4.8/5)\n• Location (4.7/5)\n• Value (4.6/5)\n• Communication (4.9/5)\n\nWould you like to see reviews for a specific property?",
    type: RESPONSE_TYPES.TEXT,
    context: { intent: INTENT_TYPES.REVIEWS, entities },
  });

  const handleContactHostIntent = (message, entities) => ({
    content: "I can help you contact the host! You can:\n\n• Send a message through the app\n• Request a phone call\n• Schedule a video call\n• Ask for specific information\n\nWhat would you prefer?",
    type: RESPONSE_TYPES.QUICK_REPLIES,
    data: {
      quickReplies: [
        { id: '1', text: 'Send Message', action: 'send_message' },
        { id: '2', text: 'Request Call', action: 'request_call' },
        { id: '3', text: 'Schedule Video Call', action: 'schedule_video' },
      ],
    },
    context: { intent: INTENT_TYPES.CONTACT_HOST, entities },
  });

  // Generate session ID
  const generateSessionId = () => {
    return 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  };

  // Get welcome message
  const getWelcomeMessage = () => {
    const greetings = [
      "Hello! I'm your AI assistant. How can I help you today?",
      "Hi there! I'm here to help you with your BNB experience. What can I do for you?",
      "Welcome! I'm your AI assistant. Feel free to ask me anything about properties, bookings, or support.",
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  };

  // Clear messages
  const clearMessages = useCallback(() => {
    dispatch({ type: 'CLEAR_MESSAGES' });
  }, []);

  // Update settings
  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  // Initialize
  useEffect(() => {
    initializeChatbot();
  }, [initializeChatbot]);

  const value = {
    ...state,
    processMessage,
    clearMessages,
    updateSettings,
  };

  return (
    <ChatbotContext.Provider value={value}>
      {children}
    </ChatbotContext.Provider>
  );
};

// =============================================================================
// USE CHATBOT HOOK
// =============================================================================
export const useChatbot = () => {
  const context = useContext(ChatbotContext);
  if (!context) {
    throw new Error('useChatbot must be used within a ChatbotProvider');
  }
  return context;
};

// =============================================================================
// CHATBOT COMPONENT
// =============================================================================
export const ChatbotInterface = ({ style, onClose }) => {
  const { messages, isTyping, processMessage } = useChatbot();
  const [inputText, setInputText] = useState('');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const scrollViewRef = useRef(null);

  const handleSendMessage = useCallback(() => {
    if (inputText.trim()) {
      processMessage(inputText.trim());
      setInputText('');
    }
  }, [inputText, processMessage]);

  const handleQuickReply = useCallback((reply) => {
    processMessage(reply.text);
  }, [processMessage]);

  const renderMessage = useCallback(({ item }) => {
    const isUser = item.type === MESSAGE_TYPES.USER;
    
    return (
      <View style={[
        styles.messageContainer,
        isUser ? styles.userMessage : styles.botMessage
      ]}>
        <View style={styles.avatarContainer}>
          {isUser ? (
            <User size={24} color={Colors.white} />
          ) : (
            <Bot size={24} color={Colors.white} />
          )}
        </View>
        
        <View style={styles.messageContent}>
          <Text style={[
            styles.messageText,
            isUser ? styles.userMessageText : styles.botMessageText
          ]}>
            {item.content}
          </Text>
          
          {item.responseType === RESPONSE_TYPES.QUICK_REPLIES && item.quickReplies && (
            <View style={styles.quickRepliesContainer}>
              {item.quickReplies.map(reply => (
                <TouchableOpacity
                  key={reply.id}
                  style={styles.quickReply}
                  onPress={() => handleQuickReply(reply)}
                >
                  <Text style={styles.quickReplyText}>{reply.text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
          
          {item.responseType === RESPONSE_TYPES.CAROUSEL && item.data?.items && (
            <ScrollView horizontal style={styles.carousel}>
              {item.data.items.map(item => (
                <View key={item.id} style={styles.carouselItem}>
                  <Text style={styles.carouselTitle}>{item.title}</Text>
                  <Text style={styles.carouselSubtitle}>{item.subtitle}</Text>
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    );
  }, [handleQuickReply]);

  return (
    <View style={[styles.container, style]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Assistant</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <X size={24} color={Colors.gray900} />
        </TouchableOpacity>
      </View>
      
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
      >
        {messages.map(renderMessage)}
        
        {isTyping && (
          <View style={styles.typingIndicator}>
            <Bot size={24} color={Colors.gray700} />
            <Text style={styles.typingText}>AI is typing...</Text>
          </View>
        )}
      </ScrollView>
      
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Type your message..."
            multiline
            maxLength={500}
          />
          
          <TouchableOpacity
            style={styles.voiceButton}
            onPress={() => setIsVoiceEnabled(!isVoiceEnabled)}
          >
            {isVoiceEnabled ? (
              <MicOff size={20} color={Colors.gray700} />
            ) : (
              <Mic size={20} color={Colors.gray700} />
            )}
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.sendButton}
            onPress={handleSendMessage}
            disabled={!inputText.trim()}
          >
            <Send size={20} color={Colors.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
  },
  closeButton: {
    padding: 4,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  botMessage: {
    alignSelf: 'flex-start',
  },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.info,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  messageContent: {
    flex: 1,
    backgroundColor: Colors.gray50,
    padding: 12,
    borderRadius: 12,
  },
  userMessage: {
    backgroundColor: Colors.info,
  },
  messageText: {
    fontSize: 16,
    color: Colors.gray900,
    lineHeight: 22,
  },
  userMessageText: {
    color: Colors.white,
  },
  botMessageText: {
    color: Colors.gray900,
  },
  quickRepliesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  quickReply: {
    backgroundColor: Colors.info,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  quickReplyText: {
    color: Colors.white,
    fontSize: 14,
  },
  carousel: {
    marginTop: 8,
  },
  carouselItem: {
    backgroundColor: Colors.gray50,
    padding: 12,
    borderRadius: 8,
    marginRight: 8,
    minWidth: 150,
  },
  carouselTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 4,
  },
  carouselSubtitle: {
    fontSize: 12,
    color: Colors.gray700,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: Colors.gray50,
    borderRadius: 12,
    alignSelf: 'flex-start',
    maxWidth: '80%',
  },
  typingText: {
    fontSize: 14,
    color: Colors.gray700,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.gray100,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.gray200,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    maxHeight: 100,
  },
  voiceButton: {
    padding: 8,
  },
  sendButton: {
    backgroundColor: Colors.info,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ChatbotProvider;
