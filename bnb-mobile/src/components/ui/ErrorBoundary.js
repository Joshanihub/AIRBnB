/**
 * Professional Error Boundary Component - World-class error handling
 * Catches and handles errors gracefully with user-friendly UI
 */

import React, { Component } from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { 
  AlertCircle, 
  RefreshCw, 
  Home, 
  Mail, 
  Bug,
  Smartphone,
} from 'lucide-react-native';

// =============================================================================
// THEME CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  success: Colors.success,
  error: Colors.error,
  warning: Colors.warning,
};

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, '2xl': 48 };
const borderRadius = { sm: 8, md: 12, lg: 16, xl: 20, '2xl': 24 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// ERROR BOUNDARY COMPONENT
// =============================================================================
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null,
    };
  }

  static getDerivedStateFromError(error) {
    // Generate unique error ID for tracking
    const errorId = `ERR_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return { 
      hasError: true, 
      error,
      errorId,
    };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    
    // Log error details for debugging
    console.error('Error Boundary caught an error:', {
      error,
      errorInfo,
      errorId: this.state.errorId,
      timestamp: new Date().toISOString(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'React Native',
    });

    // In production, send error to logging service
    if (process.env.NODE_ENV === 'production') {
      // Example: sendToErrorReporting(error, errorInfo, this.state.errorId);
    }
  }

  handleRetry = () => {
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null,
      errorId: null,
    });
  };

  handleGoHome = () => {
    // Navigate to home screen
    if (this.props.navigation) {
      this.props.navigation.navigate('Home');
    } else {
      // Fallback: reload the app
      this.handleRetry();
    }
  };

  handleReportBug = () => {
    const { error, errorInfo, errorId } = this.state;
    
    const bugReport = {
      errorId,
      error: error?.toString(),
      stack: error?.stack,
      componentStack: errorInfo?.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'React Native',
    };

    // In a real app, this would open email client or bug reporting form
    console.log('Bug Report:', bugReport);
    
    // Example: open email client
    const subject = `Bug Report - ${errorId}`;
    const body = `Error ID: ${errorId}\\n\\nError: ${bugReport.error}\\n\\nStack Trace:\\n${bugReport.stack}\\n\\nComponent Stack:\\n${bugReport.componentStack}`;
    
    if (typeof Linking !== 'undefined') {
      Linking.openURL(`mailto:support@bnb.app?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    }
  };

  getErrorType = (error) => {
    if (!error) return 'unknown';
    
    const errorMessage = error.message.toLowerCase();
    
    if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
      return 'network';
    }
    if (errorMessage.includes('permission') || errorMessage.includes('unauthorized')) {
      return 'permission';
    }
    if (errorMessage.includes('timeout')) {
      return 'timeout';
    }
    if (errorMessage.includes('parse') || errorMessage.includes('json')) {
      return 'parse';
    }
    
    return 'general';
  };

  getErrorMessage = (error) => {
    const errorType = this.getErrorType(error);
    
    const messages = {
      network: 'Connection problem. Please check your internet connection and try again.',
      permission: 'Permission denied. You may not have access to this feature.',
      timeout: 'Request timed out. The server took too long to respond.',
      parse: 'Data format error. We received unexpected data from the server.',
      general: 'Something went wrong. We\'re working to fix this issue.',
      unknown: 'An unexpected error occurred. Please try again.',
    };
    
    return messages[errorType] || messages.unknown;
  };

  getErrorIcon = (errorType) => {
    const icons = {
      network: Smartphone,
      permission: AlertCircle,
      timeout: Clock,
      parse: Bug,
      general: AlertCircle,
      unknown: AlertCircle,
    };
    
    return icons[errorType] || AlertCircle;
  };

  render() {
    if (this.state.hasError) {
      const errorType = this.getErrorType(this.state.error);
      const ErrorIcon = this.getErrorIcon(errorType);
      const errorMessage = this.getErrorMessage(this.state.error);
      
      return (
        <View style={styles.container}>
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Error Icon */}
            <View style={styles.iconContainer}>
              <ErrorIcon size={64} color={COLORS.error} />
            </View>
            
            {/* Error Title */}
            <Text style={styles.title}>Oops! Something went wrong</Text>
            
            {/* Error Message */}
            <Text style={styles.message}>{errorMessage}</Text>
            
            {/* Error ID (for debugging) */}
            {process.env.NODE_ENV === 'development' && this.state.errorId && (
              <View style={styles.errorIdContainer}>
                <Text style={styles.errorIdLabel}>Error ID:</Text>
                <Text style={styles.errorIdValue}>{this.state.errorId}</Text>
              </View>
            )}
            
            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
              <TouchableOpacity 
                style={styles.primaryButton} 
                onPress={this.handleRetry}
              >
                <RefreshCw size={20} color={COLORS.cream} />
                <Text style={styles.primaryButtonText}>Try Again</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.secondaryButton} 
                onPress={this.handleGoHome}
              >
                <Home size={20} color={COLORS.accent} />
                <Text style={styles.secondaryButtonText}>Go Home</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.tertiaryButton} 
                onPress={this.handleReportBug}
              >
                <Mail size={20} color={COLORS.silver} />
                <Text style={styles.tertiaryButtonText}>Report Bug</Text>
              </TouchableOpacity>
            </View>
            
            {/* Development Info */}
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <View style={styles.devInfo}>
                <Text style={styles.devTitle}>Development Info</Text>
                <Text style={styles.devError}>
                  {this.state.error.toString()}
                </Text>
                {this.state.errorInfo && (
                  <Text style={styles.devStack}>
                    {this.state.errorInfo.componentStack}
                  </Text>
                )}
              </View>
            )}
          </ScrollView>
        </View>
      );
    }

    return this.props.children;
  }
}

// =============================================================================
// FALLBACK COMPONENT
// =============================================================================
const FallbackScreen = ({ message, onRetry }) => (
  <View style={styles.container}>
    <View style={styles.iconContainer}>
      <AlertCircle size={64} color={COLORS.error} />
    </View>
    <Text style={styles.title}>Something went wrong</Text>
    <Text style={styles.message}>
      {message || 'An unexpected error occurred. Please try again.'}
    </Text>
    <TouchableOpacity style={styles.primaryButton} onPress={onRetry}>
      <RefreshCw size={20} color={COLORS.cream} />
      <Text style={styles.primaryButtonText}>Try Again</Text>
    </TouchableOpacity>
  </View>
);

// =============================================================================
// NETWORK ERROR COMPONENT
// =============================================================================
const NetworkError = ({ onRetry }) => (
  <View style={styles.container}>
    <View style={styles.iconContainer}>
      <Smartphone size={64} color={COLORS.error} />
    </View>
    <Text style={styles.title}>Connection Error</Text>
    <Text style={styles.message}>
      Unable to connect to our servers. Please check your internet connection and try again.
    </Text>
    <TouchableOpacity style={styles.primaryButton} onPress={onRetry}>
      <RefreshCw size={20} color={COLORS.cream} />
      <Text style={styles.primaryButtonText}>Retry</Text>
    </TouchableOpacity>
  </View>
);

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    maxWidth: 400,
  },
  iconContainer: {
    marginBottom: spacing.xl,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: COLORS.cream,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  message: {
    fontSize: typography.fontSize.base,
    color: COLORS.silver,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  errorIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: spacing.xl,
  },
  errorIdLabel: {
    fontSize: typography.fontSize.sm,
    color: COLORS.silver,
    marginRight: spacing.sm,
  },
  errorIdValue: {
    fontSize: typography.fontSize.sm,
    color: COLORS.accent,
    fontFamily: 'monospace',
  },
  actionsContainer: {
    width: '100%',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  primaryButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  secondaryButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.accent,
  },
  tertiaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    gap: spacing.sm,
  },
  tertiaryButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: COLORS.silver,
  },
  devInfo: {
    width: '100%',
    backgroundColor: COLORS.glass,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    marginTop: spacing.xl,
  },
  devTitle: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.accent,
    marginBottom: spacing.sm,
  },
  devError: {
    fontSize: typography.fontSize.xs,
    color: COLORS.error,
    fontFamily: 'monospace',
    marginBottom: spacing.sm,
  },
  devStack: {
    fontSize: typography.fontSize.xs,
    color: COLORS.silver,
    fontFamily: 'monospace',
  },
});

export default ErrorBoundary;
export { FallbackScreen, NetworkError };
