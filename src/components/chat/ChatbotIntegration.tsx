// @ts-nocheck — This is a React Native component; exclude from web TypeScript checking.
/**
 * Modern Chatbot Integration Component
 * Integrates the enhanced AI chatbot with actionable deep links
 * Provides seamless user experience across the Mira platform
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { X, MessageSquare, Send, Bot } from 'lucide-react-native';
import { COLORS, designTokens } from '../../theme';
import { EnhancedChatbot } from './EnhancedChatbot';
import { getAriaProps } from '../../lib/accessibility';

interface ChatbotIntegrationProps {
  position?: 'bottom' | 'top' | 'floating';
  autoOpen?: boolean;
  onToggle?: () => void;
  className?: string;
  style?: any;
}

export const ChatbotIntegration: React.FC<ChatbotIntegrationProps> = ({
  position = 'bottom',
  autoOpen = true,
  onToggle,
  className,
  style
}) => {
  const [isOpen, setIsOpen] = useState(autoOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  // Store animation value in state to avoid ref access during render
  const [pulseAnim] = useState(() => new Animated.Value(1));

  // Pulse animation for unread indicator
  useEffect(() => {
    const interval = Animated.loop(
      Animated.timing(pulseAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true
      })
    );
    
    Animated.start(interval);
    return () => clearInterval(interval);
  }, [pulseAnim]);

  const toggleChatbot = useCallback(() => {
    setIsOpen(!isOpen);
    setIsMinimized(false);
    onToggle?.();
    
    // Announce state change
    announceToScreenReader(
      isOpen ? 'Chat assistant opened' : 'Chat assistant closed'
    );
  }, [isOpen, onToggle]);

  const minimizeChatbot = useCallback(() => {
    setIsMinimized(!isMinimized);
    setIsOpen(false);
    
    announceToScreenReader('Chat assistant minimized');
  }, [isMinimized]);

  const handleAction = useCallback((actionId: string, data?: any) => {
    announceToScreenReader(`Executing ${actionId} action`);
    
    // Simulate action execution
    setTimeout(() => {
      announceToScreenReader(`Action ${actionId} completed`);
    }, 500);
  }, []);

  const getChatbotStyle = () => {
    const baseStyle = {
      backgroundColor: COLORS.glass,
      borderRadius: designTokens.borderRadius.xl,
      shadowColor: COLORS.neutral[300],
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: designTokens.borderRadius.xl,
    };

    if (position === 'floating') {
      return {
        ...baseStyle,
        position: 'absolute',
        bottom: designTokens.spacing[6],
        right: designTokens.spacing[4],
        left: designTokens.spacing[4],
        width: 320,
        maxWidth: width * 0.9,
        height: isMinimized ? 60 : 400,
        transform: [
          { translateY: isOpen ? 0 : 500 }
        ],
      };
    }

    if (position === 'top') {
      return {
        ...baseStyle,
        position: 'absolute',
        top: designTokens.spacing[20],
        left: designTokens.spacing[4],
        right: designTokens.spacing[4],
        width: 320,
        height: isMinimized ? 60 : 200,
        transform: [
          { translateY: isOpen ? 0 : -200 }
        ],
      };
    }

    return {
      ...baseStyle,
      position: 'relative',
      width: '100%',
      height: isMinimized ? 60 : 120,
      alignSelf: position === 'bottom' ? 'flex-end' : 'flex-start',
      ...style
    };
  };

  const unreadIndicatorStyle = {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 16,
    height: 16,
    backgroundColor: COLORS.accent,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  };

  return (
    <View style={getChatbotStyle()} className={className}>
      {/* Toggle Button */}
      <TouchableOpacity
        style={{
          position: 'absolute',
          top: position === 'bottom' ? -10 : position === 'top' ? -10 : undefined,
          ...(position === 'left' ? { left: 10 } : position === 'right' ? { right: 10 } : {}),
          zIndex: 1000
        }}
        onPress={toggleChatbot}
        accessible={true}
        accessibilityLabel={isOpen ? 'Minimize chat assistant' : 'Open chat assistant'}
        accessibilityRole="button"
      >
        <Animated.View
          style={[
            {
              transform: [{ rotate: isOpen ? '180deg' : '0deg' }]
            },
            { opacity: pulseAnim }
          ]}
        >
          <Bot 
            size={20} 
            color={COLORS.cream} 
            style={{ marginLeft: 4 }}
          />
          <Text style={{ 
            fontSize: designTokens.typography.sm, 
            fontWeight: designTokens.typography.fontWeight.medium, 
            color: COLORS.cream,
            marginLeft: 4 
          }}>
            {isOpen ? 'Minimize' : 'Expand'}
          </Text>
        </Animated.View>
      </TouchableOpacity>

      {/* Unread Indicator */}
      {unreadCount > 0 && (
        <Animated.View style={[unreadIndicatorStyle, { opacity: pulseAnim }]}>
          <Text style={{
            fontSize: 10,
            fontWeight: designTokens.typography.fontWeight.bold,
            color: COLORS.cream,
            textAlign: 'center'
          }}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </Text>
        </Animated.View>
      )}

      {/* Enhanced Chatbot Component */}
      <EnhancedChatbot
        onAction={handleAction}
        onNavigate={(screen, params) => {
          // This would be handled by the parent navigation
          console.log(`Navigate to: ${screen}`, params);
        }}
        onBook={(bookingId) => {
          console.log(`Book property: ${bookingId}`);
        }}
        onCall={(phoneNumber) => {
          console.log(`Call: ${phoneNumber}`);
        }}
        onShare={(content) => {
          console.log(`Share: ${content}`);
        }}
        style={{
          width: '100%',
          height: isMinimized ? 60 : '100%',
          opacity: isMinimized ? 0.8 : 1,
          transform: [{ scale: isMinimized ? 0.8 : 1 }]
        }}
      />
    </View>
  );
};
