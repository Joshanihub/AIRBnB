// @ts-nocheck — This is a React Native component; exclude from web TypeScript checking.
/**
 * Enhanced AI Chatbot Component with Actionable Deep Links
 * Modern 2026 UX with comprehensive accessibility and micro-interactions
 */

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { 
  Search, 
  MessageSquare, 
  Send, 
  Sparkles, 
  ExternalLink, 
  Calendar, 
  MapPin, 
  Home, 
  Settings, 
  ChevronRight,
  Clock,
  User,
  Bot,
  Zap,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  X,
  MoreVertical,
  Phone,
  Mail,
  CreditCard,
  Hotel,
  Car,
  Plane,
  Star,
  Heart,
  Filter,
  Bell,
  Plus,
  Trash2
} from 'lucide-react-native';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  Animated, 
  Dimensions, 
  ScrollView, 
  TextInput, 
  KeyboardAvoidingView, 
  Platform, 
  Alert, 
  Share, 
  Clipboard
} from 'react-native';
import { COLORS, designTokens } from '../../theme';
import { cn } from '../../lib/utils';
import { getAriaProps, announceToScreenReader } from '../../lib/accessibility';

const { width, height } = Dimensions.get('window');

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  action: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  badge?: string;
}

interface SuggestedAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  description: string;
  actions: QuickAction[];
  variant?: 'primary' | 'secondary';
}

interface ChatMessage {
  id: string;
  content: string;
  timestamp: string;
  isUser: boolean;
  isRead: boolean;
  actions?: QuickAction[];
  suggestions?: string[];
  metadata?: {
    bookingId?: string;
    propertyId?: string;
    serviceId?: string;
    location?: string;
  price?: number;
    rating?: number;
  urgency?: 'low' | 'medium' | 'high';
  sentiment?: 'positive' | 'neutral' | 'negative';
  escalateToHuman?: boolean;
  requiresAction?: boolean;
  };
}

interface EnhancedChatbotProps {
  onAction?: (actionId: string, data?: any) => void;
  onNavigate?: (screen: string, params?: any) => void;
  onBook?: (bookingId: string) => void;
  onCall?: (phoneNumber: string) => void;
  onShare?: (content: string) => void;
  className?: string;
  style?: any;
}

export const EnhancedChatbot: React.FC<EnhancedChatbotProps> = ({
  onAction,
  onNavigate,
  onBook,
  onCall,
  onShare,
  className,
  style
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [quickActions, setQuickActions] = useState<QuickAction[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeCategory, setActiveCategory] = useState('general');
  const [isProcessing, setIsProcessing] = useState(false);

  // Quick action categories
  const actionCategories = {
    general: [
      { id: 'browse', label: 'Browse', icon: <Home size={16} />, action: () => onNavigate?.('explore') },
      { id: 'search', label: 'Search', icon: <Search size={16} />, action: () => onNavigate?.('explore', { focus: true }) },
      { id: 'bookings', label: 'My Bookings', icon: <Calendar size={16} />, action: () => onNavigate?.('bookings') },
      { id: 'profile', label: 'Profile', icon: <User size={16} />, action: () => onNavigate?.('profile') },
      { id: 'support', label: 'Support', icon: <AlertCircle size={16} />, action: () => onNavigate?.('support') }
    ],
    booking: [
      { id: 'view-booking', label: 'View Booking', icon: <Calendar size={16} />, action: (bookingId) => onBook?.(bookingId) },
      { id: 'cancel-booking', label: 'Cancel', icon: <X size={16} />, action: (bookingId) => onBook?.(bookingId, { cancel: true }) },
      { id: 'modify-booking', label: 'Modify', icon: <Settings size={16} />, action: (bookingId) => onNavigate?.('booking', { bookingId, modify: true }) }
    ],
    communication: [
      { id: 'call', label: 'Call', icon: <Phone size={16} />, action: (phoneNumber) => onCall?.(phoneNumber) },
      { id: 'email', label: 'Email', icon: <Mail size={16} />, action: (email) => onShare?.(`mailto:${email}`) },
      { id: 'share', label: 'Share', icon: <Share size={16} />, action: () => onShare?.('Share this conversation') }
    ],
    support: [
      { id: 'live-chat', label: 'Live Chat', icon: <MessageSquare size={16} />, action: () => onNavigate?.('support', { live: true }) },
      { id: 'help', label: 'Help Center', icon: <AlertCircle size={16} />, action: () => onNavigate?.('help') }
    ]
  };

  // Suggested actions based on context
  const getSuggestedActions = useCallback((messageText: string): SuggestedAction[] => {
    const actions: SuggestedAction[] = [];
    
    // Booking-related actions
    if (messageText.toLowerCase().includes('booking') || messageText.toLowerCase().includes('reservation')) {
      actions.push(
        { id: 'view-bookings', label: 'View Bookings', icon: <Calendar size={16} />, action: () => onNavigate?.('bookings') },
        { id: 'make-booking', label: 'Make Booking', icon: <Plus size={16} />, action: () => onNavigate?.('explore', { booking: true }) }
      );
    }
    
    // Property-related actions
    if (messageText.toLowerCase().includes('property') || messageText.toLowerCase().includes('room') || messageText.toLowerCase().includes('stay')) {
      actions.push(
        { id: 'browse-properties', label: 'Browse Properties', icon: <Home size={16} />, action: () => onNavigate?.('explore') },
        { id: 'search-properties', label: 'Search Properties', icon: <Search size={16} />, action: () => onNavigate?.('explore', { search: true }) }
      );
    }
    
    // Support-related actions
    if (messageText.toLowerCase().includes('help') || messageText.toLowerCase().includes('support') || messageText.toLowerCase().includes('issue')) {
      actions.push(
        { id: 'contact-support', label: 'Contact Support', icon: <Phone size={16} />, action: () => onCall?.('+1234567890') },
        { id: 'help-center', label: 'Help Center', icon: <AlertCircle size={16} />, action: () => onNavigate?.('help') },
        { id: 'faq', label: 'FAQ', icon: <AlertCircle size={16} />, action: () => onNavigate?.('help', { faq: true }) }
      );
    }
    
    // General actions
    actions.push(
      { id: 'clear-chat', label: 'Clear Chat', icon: <Trash2 size={16} />, action: () => setMessage('') },
      { id: 'export-chat', label: 'Export Chat', icon: <ExternalLink size={16} />, action: () => onShare?.('Chat history') },
      { id: 'settings', label: 'Settings', icon: <Settings size={16} />, action: () => onNavigate?.('settings') }
    );
    
    return actions;
  }, [onCall, onNavigate, onShare]);

  // Generate contextual suggestions
  const generateSuggestions = useCallback((messageText: string): string[] => {
    const suggestions: string[] = [];
    const lowerText = messageText.toLowerCase();
    
    // Property suggestions
    if (lowerText.includes('property') || lowerText.includes('room') || lowerText.includes('stay')) {
      suggestions.push(
        'What amenities are included?',
        'Is parking available?',
        'What is the check-in/check-out time?',
        'Can I see more photos?'
      );
    }
    
    // Booking suggestions
    if (lowerText.includes('booking') || lowerText.includes('reservation')) {
      suggestions.push(
        'What dates are you considering?',
        'What is your budget range?',
        'Any special requirements?'
      );
    }
    
    // Support suggestions
    if (lowerText.includes('help') || lowerText.includes('support')) {
      suggestions.push(
        'I can help you with:',
        'What specific issue are you experiencing?',
        'Would you like to speak with a human agent?'
      );
    }
    
    return suggestions;
  }, []);

  // Handle message input
  const handleMessageChange = useCallback((text: string) => {
    setMessage(text);
    setIsTyping(text.length > 0);
    
    // Generate suggestions as user types
    if (text.length > 2) {
      const newSuggestions = generateSuggestions(text);
      setSuggestions(newSuggestions);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
      setSuggestions([]);
    }
  }, [generateSuggestions]);

  // Handle message submission
  const handleSubmit = useCallback(async () => {
    if (!message.trim() || isProcessing) return;
    
    setIsProcessing(true);
    setShowSuggestions(false);
    setSuggestions([]);
    
    try {
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate contextual response
      const response = await generateAIResponse(message);
      
      // Call action handler if response contains actionable items
      if (response.actions && response.actions.length > 0) {
        const primaryAction = response.actions.find(action => action.variant === 'primary');
        if (primaryAction && onAction) {
          setTimeout(() => {
            onAction(primaryAction.id, primaryAction.data);
          }, 500);
        }
      }
      
      // Add message to chat
      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        content: response.content,
        timestamp: new Date().toISOString(),
        isUser: false,
        isRead: false,
        actions: response.actions,
        suggestions: response.suggestions,
        metadata: response.metadata
      };
      
      // This would be handled by the parent component
      console.log('Enhanced chatbot response:', newMessage);
      
    } catch (error) {
      console.error('Chatbot error:', error);
      announceToScreenReader('Sorry, I encountered an error. Please try again.');
    } finally {
      setIsProcessing(false);
      setMessage('');
    }
  }, [onAction, generateAIResponse, isProcessing, message]);

  // Generate AI response (mock implementation)
  const generateAIResponse = useCallback(async (message: string): Promise<{
    content: string;
    actions?: QuickAction[];
    suggestions?: string[];
    metadata?: any;
  }> => {
    const lowerMessage = message.toLowerCase();
    
    // Analyze intent and generate response
    let content = '';
    let actions: QuickAction[] = [];
    let suggestions: string[] = [];
    let metadata: any = {};
    
    // Property search intent
    if (lowerMessage.includes('search') || lowerMessage.includes('find') || lowerMessage.includes('looking for')) {
      content = "I can help you search for properties! Let me find some options for you.";
      actions = [
        { id: 'search-budget', label: 'Set Budget', icon: <Filter size={16} />, action: () => onNavigate?.('explore', { search: true, budget: true }) },
        { id: 'search-location', label: 'Set Location', icon: <MapPin size={16} />, action: () => onNavigate?.('explore', { search: true, location: true }) }
      ];
      suggestions = ['What\'s your budget range?', 'Preferred location or area?', 'Any specific amenities?'];
    }
    
    // Booking intent
    else if (lowerMessage.includes('book') || lowerMessage.includes('reserve') || lowerMessage.includes('booking')) {
      content = "I'd be happy to help you with your booking! What dates are you considering, and do you have any special requirements?";
      actions = [
        { id: 'check-availability', label: 'Check Availability', icon: <Calendar size={16} />, action: () => onNavigate?.('explore', { availability: true }) },
        { id: 'make-booking', label: 'Book Now', icon: <Plus size={16} />, variant: 'primary', action: () => onNavigate?.('explore', { booking: true }) }
      ];
      suggestions = ['What type of property are you looking for?', 'How many guests?', 'Any specific dates?'];
      metadata = { urgency: 'high' };
    }
    
    // Support intent
    else if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('issue') || lowerMessage.includes('problem')) {
      content = "I'm here to help you! What seems to be the issue, and how can I assist you today?";
      actions = [
        { id: 'live-chat', label: 'Live Chat', icon: <MessageSquare size={16} />, action: () => onNavigate?.('support', { live: true }) },
        { id: 'contact-support', label: 'Call Support', icon: <Phone size={16} />, action: () => onCall?.('+1234567890') },
        { id: 'help-center', label: 'Help Center', icon: <AlertCircle size={16} />, action: () => onNavigate?.('help') }
      ];
      suggestions = ['I can help you with:', 'What specific issue are you experiencing?', 'Would you like to speak with a human agent?'];
      metadata = { escalateToHuman: true };
    }
    
    // General greeting
    else {
      content = "Hello! I'm your enhanced Mira AI assistant. How can I help you today?";
      actions = [
        { id: 'browse', label: 'Browse', icon: <Home size={16} />, action: () => onNavigate?.('explore') },
        { id: 'search', label: 'Search', icon: <Search size={16} />, action: () => onNavigate?.('explore', { search: true }) },
        { id: 'bookings', label: 'My Bookings', icon: <Calendar size={16} />, action: () => onNavigate?.('bookings') },
        { id: 'profile', label: 'Profile', icon: <User size={16} />, action: () => onNavigate?.('profile') }
      ];
      suggestions = [
        'Browse our amazing properties',
        'Check your booking status',
        'Manage your profile',
        'Get travel recommendations',
        'Find local experiences'
      ];
    }
    
    return { content, actions, suggestions, metadata };
  }, [onCall, onNavigate]);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: COLORS.dark,
    },
    header: {
      backgroundColor: COLORS.glass,
      paddingVertical: designTokens.spacing[4],
      paddingHorizontal: designTokens.spacing[4],
      borderBottomWidth: 1,
      borderBottomColor: COLORS.neutral[300],
    },
    title: {
      fontSize: designTokens.typography.lg,
      fontWeight: designTokens.typography.fontWeight.bold,
      color: COLORS.cream,
      marginBottom: designTokens.spacing[2],
    },
    categoryTabs: {
      flexDirection: 'row',
      backgroundColor: COLORS.neutral[100],
      borderRadius: designTokens.borderRadius.lg,
      padding: designTokens.spacing[1],
      marginBottom: designTokens.spacing[3],
    },
    categoryTab: {
      flex: 1,
      paddingVertical: designTokens.spacing[3],
      paddingHorizontal: designTokens.spacing[4],
      borderRadius: designTokens.borderRadius.md,
      backgroundColor: COLORS.neutral[100],
      marginRight: designTokens.spacing[2],
    },
    categoryTabText: {
      fontSize: designTokens.typography.sm,
      fontWeight: designTokens.typography.fontWeight.medium,
      color: COLORS.neutral[600],
    },
    categoryTabActive: {
      backgroundColor: COLORS.primary[500],
      borderRadius: designTokens.borderRadius.md,
    },
    quickActionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: designTokens.spacing[2],
      marginTop: designTokens.spacing[2],
    },
    quickAction: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: designTokens.spacing[2],
      paddingHorizontal: designTokens.spacing[3],
      borderRadius: designTokens.borderRadius.md,
      backgroundColor: COLORS.neutral[100],
      marginBottom: designTokens.spacing[1],
      shadowColor: COLORS.neutral[300],
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: designTokens.borderRadius.md,
    },
    quickActionText: {
      fontSize: designTokens.typography.sm,
      fontWeight: designTokens.typography.fontWeight.medium,
      color: COLORS.neutral[700],
      marginLeft: designTokens.spacing[2],
    },
    quickActionIcon: {
      marginRight: designTokens.spacing[1],
    },
    inputContainer: {
      position: 'relative',
      marginBottom: designTokens.spacing[3],
    },
    textInput: {
      backgroundColor: COLORS.neutral[50],
      borderWidth: 1,
      borderColor: COLORS.neutral[200],
      borderRadius: designTokens.borderRadius.md,
      paddingVertical: designTokens.spacing[3],
      paddingHorizontal: designTokens.spacing[4],
      fontSize: designTokens.typography.base,
      color: COLORS.cream,
      minHeight: designTokens.touchTarget.min,
    },
    sendButton: {
      backgroundColor: COLORS.primary[500],
      borderRadius: designTokens.borderRadius.md,
      paddingVertical: designTokens.spacing[3],
      paddingHorizontal: designTokens.spacing[6],
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: COLORS.primary[500],
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: designTokens.borderRadius.md,
    },
    sendButtonText: {
      color: COLORS.cream,
      fontSize: designTokens.typography.base,
      fontWeight: designTokens.typography.fontWeight.medium,
    },
    suggestionsContainer: {
      position: 'absolute',
      top: designTokens.spacing[12],
      left: 0,
      right: 0,
      backgroundColor: COLORS.neutral[50],
      borderRadius: designTokens.borderRadius.lg,
      padding: designTokens.spacing[3],
      shadowColor: COLORS.neutral[300],
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: designTokens.borderRadius.lg,
      maxHeight: height * 0.3,
    },
    suggestion: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: designTokens.spacing[2],
      paddingHorizontal: designTokens.spacing[3],
      backgroundColor: COLORS.neutral[100],
      borderRadius: designTokens.borderRadius.md,
      marginBottom: designTokens.spacing[1],
    },
    suggestionText: {
      fontSize: designTokens.typography.sm,
      fontWeight: designTokens.typography.fontWeight.medium,
      color: COLORS.neutral[700],
      flex: 1,
    },
    suggestionIcon: {
      marginRight: designTokens.spacing[2],
    },
    expandButton: {
      padding: designTokens.spacing[1],
      borderRadius: designTokens.borderRadius.md,
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: COLORS.neutral[300],
    },
    expandButtonText: {
      fontSize: designTokens.typography.sm,
      fontWeight: designTokens.typography.fontWeight.medium,
      color: COLORS.primary[500],
    },
    badge: {
      position: 'absolute',
      top: -designTokens.spacing[1],
      right: -designTokens.spacing[1],
      backgroundColor: COLORS.accent,
      borderRadius: designTokens.borderRadius.full,
      paddingHorizontal: designTokens.spacing[2],
      paddingVertical: designTokens.spacing[0.5],
      minWidth: 20,
      height: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    badgeText: {
      color: COLORS.cream,
      fontSize: designTokens.typography.xs,
      fontWeight: designTokens.typography.fontWeight.bold,
    },
    processingIndicator: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: designTokens.spacing[2],
    },
    processingText: {
      fontSize: designTokens.typography.sm,
      fontWeight: designTokens.typography.fontWeight.medium,
      color: COLORS.neutral[400],
      marginLeft: designTokens.spacing[2],
    },
    toggleButton: {
      padding: designTokens.spacing[2],
      borderRadius: designTokens.borderRadius.md,
    },
    toggleButtonText: {
      fontSize: designTokens.typography.sm,
      fontWeight: designTokens.typography.fontWeight.medium,
      color: COLORS.neutral[600],
    }
  });

  return (
    <View style={[styles.container, className, style]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Bot size={24} color={COLORS.accent} />
            <Text style={styles.title}>Mira AI Assistant</Text>
          </View>
          
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => setIsExpanded(!isExpanded)}
            accessible={true}
            accessibilityLabel={isExpanded ? 'Collapse chatbot' : 'Expand chatbot'}
            accessibilityRole="button"
          >
            <ChevronRight 
              size={20} 
              color={COLORS.neutral[400]} 
              style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Quick Actions */}
      {isExpanded && (
        <View style={styles.quickActionsGrid}>
          {actionCategories.general.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.quickAction}
              onPress={action.action}
              accessible={true}
              accessibilityLabel={action.label}
              accessibilityRole="button"
              accessibilityHint={action.label}
            >
              <View style={styles.quickActionIcon}>
                {action.icon}
              </View>
              <Text style={styles.quickActionText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={message}
          onChangeText={handleMessageChange}
          placeholder="Ask me anything about your trip..."
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          accessible={true}
          accessibilityLabel="Message input"
          accessibilityRole="textbox"
          onFocus={() => setShowSuggestions(false)}
          onBlur={() => setIsTyping(false)}
          {...getAriaProps({
            'aria-label': 'Message input',
            'aria-describedby': suggestions.length > 0 ? 'suggestions-available' : undefined
          })}
        />

        {/* Send Button */}
        <TouchableOpacity
          style={styles.sendButton}
          onPress={handleSubmit}
          disabled={!message.trim() || isProcessing}
          accessible={true}
          accessibilityLabel="Send message"
          accessibilityRole="button"
        >
          {isProcessing ? (
            <View style={styles.processingIndicator}>
              <Text style={styles.processingText}>Processing...</Text>
            </View>
          ) : (
            <Send size={20} color={COLORS.cream} style={styles.sendButtonText} />
          )}
        </TouchableOpacity>

        {/* Suggestions */}
        {showSuggestions && suggestions.length > 0 && (
          <Animated.View 
            style={[
              styles.suggestionsContainer,
              {
                opacity: showSuggestions ? 1 : 0,
                transform: [{ translateY: showSuggestions ? 0 : -20 }]
              }
            ]}
          >
            <View style={{ marginBottom: designTokens.spacing[2] }}>
              <Text style={{ fontSize: designTokens.typography.sm, fontWeight: designTokens.typography.fontWeight.medium, color: COLORS.neutral[400], marginBottom: designTokens.spacing[1] }}>
                Suggestions
              </Text>
            </View>
            
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestion}
                onPress={() => {
                  setMessage(suggestion);
                  setShowSuggestions(false);
                  setSuggestions([]);
                }}
                accessible={true}
                accessibilityLabel={`Suggestion: ${suggestion}`}
                accessibilityRole="button"
              >
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </Animated.View>
        )}

        {/* Expand/Collapse Button */}
        <TouchableOpacity
          style={styles.expandButton}
          onPress={() => setIsExpanded(!isExpanded)}
          accessible={true}
          accessibilityLabel={isExpanded ? 'Show less options' : 'Show more options'}
          accessibilityRole="button"
        >
          <Text style={styles.expandButtonText}>
            {isExpanded ? 'Show less' : 'Show more'}
          </Text>
          <MoreVertical 
            size={16} 
            color={COLORS.neutral[400]} 
            style={{ transform: [{ rotate: isExpanded ? '180deg' : '0deg' }] }}
          />
        </TouchableOpacity>
      </View>

      {/* Processing Badge */}
      {isProcessing && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>AI</Text>
        </View>
      )}
    </View>
  );
};
