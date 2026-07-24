/**
 * ForgotPasswordScreen - Password recovery flow
 * Complete end-to-end password reset functionality
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { ArrowLeft, Mail, CheckCircle, Key } from 'lucide-react-native';
import supabase from '../lib/supabase';import { Colors } from '../constants/colors';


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
};

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
const borderRadius = { lg: 16, xl: 24 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24 },
  fontWeight: { medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState(null);

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert('Missing Email', 'Please enter your email address.');
      return;
    }

    if (!email.includes('@') || !email.includes('.')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (!supabase) {
        throw new Error('Supabase Auth is not configured for this build.');
      }
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.toLowerCase());
      if (resetError) throw resetError;
      setEmailSent(true);
    } catch (err) {
      const errorMessage = err?.message || 'Failed to send reset email. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    setLoading(true);
    try {
      if (!supabase) {
        throw new Error('Supabase Auth is not configured for this build.');
      }
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.toLowerCase());
      if (resetError) throw resetError;
      Alert.alert('Email Sent', 'A new reset link has been sent to your email.');
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to resend email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <View style={styles.container}>
        <View style={styles.successContainer}>
          <View style={styles.successIconContainer}>
            <CheckCircle color={COLORS.success} size={64} />
          </View>
          <Text style={styles.successTitle}>Check Your Email</Text>
          <Text style={styles.successMessage}>
            We&apos;ve sent a password reset link to:
          </Text>
          <Text style={styles.emailText}>{email}</Text>
          <Text style={styles.instructionsText}>
            Click the link in the email to reset your password. If you don&apos;t see the email, check your spam folder.
          </Text>

          <TouchableOpacity 
            style={styles.resendButton}
            onPress={handleResendEmail}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.accent} />
            ) : (
              <Text style={styles.resendButtonText}>Resend Email</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.backToLoginButton}
            onPress={() => navigation?.navigate('Login')}
          >
            <Text style={styles.backToLoginText}>Back to Sign In</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation?.goBack()}
        >
          <ArrowLeft color={COLORS.cream} size={24} />
        </TouchableOpacity>

        <View style={styles.iconContainer}>
          <Key color={COLORS.accent} size={48} />
        </View>

        <Text style={styles.title}>Forgot Password?</Text>
        <Text style={styles.subtitle}>
          No worries! Enter your email address and we&apos;ll send you a link to reset your password.
        </Text>

        {/* Error Message */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Email Address</Text>
          <View style={styles.inputContainer}>
            <Mail size={18} color={COLORS.silver} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor={COLORS.silver}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleResetPassword}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.cream} />
          ) : (
            <Text style={styles.submitButtonText}>Send Reset Link</Text>
          )}
        </TouchableOpacity>

        {/* Back to Sign In Link */}
        <View style={styles.loginLink}>
          <Text style={styles.loginText}>Remember your password? </Text>
          <TouchableOpacity onPress={() => navigation?.navigate('Login')}>
            <Text style={styles.loginLinkText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.dark 
  },
  scrollContent: { 
    padding: spacing.lg, 
    paddingTop: 60,
    paddingBottom: 40 
  },
  backButton: { 
    marginBottom: spacing.xl 
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(235, 94, 40, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  title: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize['2xl'], 
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.sm,
  },
  subtitle: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.base,
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  errorContainer: {
    backgroundColor: `${COLORS.error}15`,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.error,
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.lg,
  },
  errorText: {
    color: COLORS.error,
    fontSize: typography.fontSize.sm,
  },
  form: { 
    marginBottom: spacing.xl 
  },
  label: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.sm, 
    marginBottom: spacing.sm 
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: spacing.md,
  },
  inputIcon: { 
    marginRight: spacing.sm 
  },
  input: {
    flex: 1,
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    paddingVertical: spacing.md,
  },
  submitButton: {
    backgroundColor: COLORS.accent,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.sm 
  },
  loginLinkText: { 
    color: COLORS.accent, 
    fontSize: typography.fontSize.sm, 
    fontWeight: typography.fontWeight.semibold 
  },
  // Success Screen Styles
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  successIconContainer: {
    marginBottom: spacing.lg,
  },
  successTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  successMessage: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emailText: {
    color: COLORS.accent,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  instructionsText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  resendButton: {
    backgroundColor: 'rgba(235, 94, 40, 0.15)',
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: `${COLORS.accent}40`,
  },
  resendButtonText: {
    color: COLORS.accent,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  backToLoginButton: {
    padding: spacing.md,
  },
  backToLoginText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
});
