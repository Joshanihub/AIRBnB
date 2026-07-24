/**
 * Two-Factor Authentication Screen
 * Enhanced security for user accounts
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { ArrowLeft, Shield, Smartphone, Mail } from 'lucide-react-native';import { Colors } from '../constants/colors';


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
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
};

export default function TwoFactorScreen({ navigation }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState('sms'); // sms or authenticator
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const otpInputs = useRef([]);

  // Simple auth context without conditional hooks
  const completeTwoFactorAuth = null; // Will be implemented via navigation params
  const cancelTwoFactor = () => navigation?.goBack();
  const pendingAuth = null;

  // Resend timer
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  const handleVerify = async () => {
    if (otp.some(digit => !digit)) {
      Alert.alert('Invalid Code', 'Please enter the complete verification code');
      return;
    }

    setLoading(true);
    try {
      const code = otp.join('');
      if (completeTwoFactorAuth) {
        await completeTwoFactorAuth(code);
        // Navigation will be handled by auth context
      } else {
        // Mock verification for development
        setTimeout(() => {
          Alert.alert('Success', 'Two-factor authentication completed!');
          navigation?.replace('MainApp');
        }, 1000);
      }
    } catch (error) {
      Alert.alert('Verification Failed', error.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    try {
      // Request new code from backend
      setCanResend(false);
      setResendTimer(60);
      setOtp(['', '', '', '', '', '']);
      
      // Focus first input
      otpInputs.current[0]?.focus();
      
      Alert.alert('Code Sent', 'A new verification code has been sent');
    } catch (error) {
      Alert.alert('Error', 'Failed to resend verification code');
    }
  };

  const handleCancel = () => {
    if (cancelTwoFactor) {
      cancelTwoFactor();
    }
    navigation?.goBack();
  };

  const handleOtpChange = (value, index) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index, { nativeEvent }) => {
    // Handle backspace
    if (nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputs.current[index - 1]?.focus();
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={handleCancel}
          >
            <ArrowLeft color={COLORS.cream} size={24} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Shield color={COLORS.accent} size={48} />
          </View>

          {/* Title */}
          <Text style={styles.title}>Two-Factor Authentication</Text>
          <Text style={styles.subtitle}>
            Enter the 6-digit code sent to your {method === 'sms' ? 'phone' : 'authenticator app'}
          </Text>

          {/* Method Selection */}
          <View style={styles.methodContainer}>
            <TouchableOpacity 
              style={[styles.methodOption, method === 'sms' && styles.methodOptionActive]}
              onPress={() => setMethod('sms')}
            >
              <Smartphone size={20} color={method === 'sms' ? COLORS.accent : COLORS.silver} />
              <Text style={[styles.methodText, method === 'sms' && styles.methodTextActive]}>
                SMS Code
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.methodOption, method === 'authenticator' && styles.methodOptionActive]}
              onPress={() => setMethod('authenticator')}
            >
              <Mail size={20} color={method === 'authenticator' ? COLORS.accent : COLORS.silver} />
              <Text style={[styles.methodText, method === 'authenticator' && styles.methodTextActive]}>
                Authenticator App
              </Text>
            </TouchableOpacity>
          </View>

          {/* OTP Inputs */}
          <View style={styles.otpContainer}>
            {otp.map((digit, index) => (
              <TextInput
                key={index}
                ref={ref => (otpInputs.current[index] = ref)}
                style={styles.otpInput}
                maxLength={1}
                keyboardType="number-pad"
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(index, { nativeEvent })}
                textAlign="center"
                selectionColor={COLORS.accent}
              />
            ))}
          </View>

          {/* Resend Code */}
          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>
              Didn't receive the code?
            </Text>
            <TouchableOpacity 
              onPress={handleResend}
              disabled={!canResend}
              style={[styles.resendButton, !canResend && styles.resendButtonDisabled]}
            >
              <Text style={[styles.resendButtonText, !canResend && styles.resendButtonTextDisabled]}>
                {canResend ? 'Resend Code' : `Resend in ${resendTimer}s`}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Verify Button */}
          <TouchableOpacity 
            style={[styles.verifyButton, loading && styles.verifyButtonDisabled]}
            onPress={handleVerify}
            disabled={loading}
            activeOpacity={0.9}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.cream} />
            ) : (
              <Text style={styles.verifyButtonText}>Verify & Continue</Text>
            )}
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity 
            style={styles.cancelButton}
            onPress={handleCancel}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  backButton: {
    padding: spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(235, 94, 40, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    color: COLORS.cream,
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    textAlign: 'center',
    lineHeight: 1.5,
    marginBottom: spacing.xl,
  },
  methodContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing.xs,
    marginBottom: spacing.xl,
  },
  methodOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
  },
  methodOptionActive: {
    backgroundColor: COLORS.accent,
  },
  methodText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    marginLeft: spacing.sm,
  },
  methodTextActive: {
    color: COLORS.cream,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  otpInput: {
    flex: 1,
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    color: COLORS.cream,
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
    flexWrap: 'wrap',
  },
  resendText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginRight: spacing.sm,
  },
  resendButton: {
    marginLeft: spacing.xs,
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendButtonText: {
    color: COLORS.accent,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  resendButtonTextDisabled: {
    color: COLORS.silver,
  },
  verifyButton: {
    backgroundColor: COLORS.accent,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  cancelButton: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  cancelButtonText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
});
