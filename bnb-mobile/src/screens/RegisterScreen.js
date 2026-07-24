/**
 * RegisterScreen - New user registration
 * With Google Sign In support
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { Mail, Lock, User, Phone, ChevronRight, ArrowLeft } from 'lucide-react-native';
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
// SAFE IMPORTS
// =============================================================================
let useAuth = null;
let useTranslation = null;
let WebBrowser = null;
let AuthSession = null;
let Constants = null;

try {
  useAuth = require('../hooks/useAuth').useAuth;
} catch (e) {
  console.log('useAuth not available');
}

try {
  useTranslation = require('../hooks/useTranslation').useTranslation;
} catch (e) {
  console.log('useTranslation not available');
}

try {
  WebBrowser = require('expo-web-browser');
  AuthSession = require('expo-auth-session');
  Constants = require('expo-constants');
} catch (e) {
  console.log('Expo modules not available');
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function RegisterScreen({ navigation }) {
  // Translation fallback
  let t = (key) => {
    const translations = {
      'auth.continue_with_google': 'Continue with Google',
      'auth.or': 'OR',
      'auth.google_sign_in': 'Google Sign In',
      'auth.failed_google': 'Failed to sign in with Google',
      'auth.sign_in_cancelled': 'Sign In Cancelled',
      'auth.you_cancelled': 'You cancelled the sign in process',
    };
    return translations[key] || key;
  };

  try {
    if (useTranslation) {
      const translationContext = useTranslation();
      if (translationContext && translationContext.t) {
        t = translationContext.t;
      }
    }
  } catch (e) {
    console.log('useTranslation error:', e);
  }

  // Auth context
  let authContext = null;
  try {
    if (useAuth) {
      authContext = useAuth();
    }
  } catch (e) {
    console.log('useAuth error:', e);
  }

  const login = authContext?.login;
  const signUpWithEmail = authContext?.signUpWithEmail;

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  // WebBrowser warmup
  useEffect(() => {
    if (WebBrowser && Platform.OS !== 'web') {
      WebBrowser.warmUpAsync();
      return () => {
        WebBrowser.coolDownAsync();
      };
    }
  }, []);

  const handleLoginSuccess = async (data) => {
    if (login) {
      await login(data.accessToken || data.token, '', data.user);
    }
    if (navigation) {
      navigation.replace('MainApp');
    }
  };

  const handleGoogleLogin = async () => {
    if (!AuthSession || !supabase) {
      Alert.alert(
        'Google Sign-In Not Available', 
        'Google Sign-In requires Supabase mobile auth and a development build. Please use email sign-up for testing.',
        [{ text: 'OK', style: 'default' }]
      );
      return;
    }

    const googleClientId = 
      process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
      Constants?.expoConfig?.extra?.googleClientId;

    if (!googleClientId) {
      Alert.alert('Google Sign-In', 'Google client ID is not configured.');
      return;
    }

    setLoading(true);
    try {
      const discovery = {
        authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
        tokenEndpoint: 'https://www.googleapis.com/oauth2/v4/token',
        revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
      };

      const request = new AuthSession.AuthRequest({
        clientId: googleClientId,
        scopes: ['openid', 'profile', 'email'],
        redirectUri: AuthSession.makeRedirectUri({
          scheme: 'bnb-mobile',
          path: 'auth',
        }),
        responseType: AuthSession.ResponseType.Code,
      });

      const result = await request.promptAsync(discovery);
      
      if (result.type === 'success' && result.params.code) {
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            queryParams: { access_type: 'offline', prompt: 'consent' },
          },
        });
        if (error) throw error;
        if (data?.url) await WebBrowser.openAuthSessionAsync(data.url);
      } else if (result.type === 'cancel') {
        Alert.alert(t('auth.sign_in_cancelled'), t('auth.you_cancelled'));
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      Alert.alert(t('auth.google_sign_in'), t('auth.failed_google'));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    // Validate
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      Alert.alert('Weak Password', 'Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      if (!signUpWithEmail) {
        throw new Error('Supabase mobile auth is not configured.');
      }
      await signUpWithEmail({
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email.toLowerCase(),
        password: formData.password,
        role: 'CLIENT',
      });
      Alert.alert('Success', 'Account created successfully. Check your email if confirmation is required.', [
        { text: 'OK', onPress: () => navigation?.navigate('Login') }
      ]);
    } catch (error) {
      const errorMessage = error?.message || 'Registration failed. Please try again.';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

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
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation?.goBack()}
          >
            <ArrowLeft color={COLORS.cream} size={24} />
          </TouchableOpacity>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join our community of travelers</Text>
        </View>

        {/* Google Sign In Button */}
        <TouchableOpacity 
          style={styles.googleBtn} 
          onPress={handleGoogleLogin}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.dark} />
          ) : (
            <>
              <Image 
                source={{ uri: 'https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png' }} 
                style={styles.googleIcon} 
              />
              <Text style={styles.googleBtnText}>{t('auth.continue_with_google')}</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>{t('auth.or')}</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>First Name</Text>
              <View style={styles.inputContainer}>
                <User size={18} color={COLORS.silver} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="John"
                  placeholderTextColor={COLORS.silver}
                  value={formData.firstName}
                  onChangeText={(text) => handleChange('firstName', text)}
                />
              </View>
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Last Name</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Doe"
                  placeholderTextColor={COLORS.silver}
                  value={formData.lastName}
                  onChangeText={(text) => handleChange('lastName', text)}
                />
              </View>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Mail size={18} color={COLORS.silver} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="john@example.com"
                placeholderTextColor={COLORS.silver}
                value={formData.email}
                onChangeText={(text) => handleChange('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Phone (optional)</Text>
            <View style={styles.inputContainer}>
              <Phone size={18} color={COLORS.silver} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="+1 234 567 8900"
                placeholderTextColor={COLORS.silver}
                value={formData.phone}
                onChangeText={(text) => handleChange('phone', text)}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Lock size={18} color={COLORS.silver} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Min. 8 characters"
                placeholderTextColor={COLORS.silver}
                value={formData.password}
                onChangeText={(text) => handleChange('password', text)}
                secureTextEntry
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.inputContainer}>
              <Lock size={18} color={COLORS.silver} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Re-enter password"
                placeholderTextColor={COLORS.silver}
                value={formData.confirmPassword}
                onChangeText={(text) => handleChange('confirmPassword', text)}
                secureTextEntry
              />
            </View>
          </View>
        </View>

        {/* Register Button */}
        <TouchableOpacity 
          style={styles.registerButton} 
          onPress={handleRegister}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.cream} />
          ) : (
            <>
              <Text style={styles.registerButtonText}>Create Account</Text>
              <ChevronRight color={COLORS.cream} size={20} />
            </>
          )}
        </TouchableOpacity>

        {/* Login Link */}
        <View style={styles.loginLink}>
          <Text style={styles.loginText}>Already have an account? </Text>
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
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { padding: spacing.lg, paddingTop: 60, paddingBottom: 40 },
  header: { marginBottom: spacing.xl },
  backButton: { marginBottom: spacing.lg },
  title: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize['2xl'], 
    fontWeight: typography.fontWeight.bold 
  },
  subtitle: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.base, 
    marginTop: spacing.xs 
  },
  googleBtn: {
    height: 56,
    backgroundColor: Colors.white,
    borderRadius: borderRadius.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  googleIcon: { 
    width: 24, 
    height: 24, 
    marginRight: spacing.md 
  },
  googleBtnText: {
    color: Colors.black, 
    fontWeight: '700', 
    fontSize: typography.fontSize.base 
  },
  divider: {
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: spacing.lg 
  },
  dividerLine: {
    flex: 1, 
    height: 1, 
    backgroundColor: 'rgba(255,255,255,0.1)' 
  },
  dividerText: {
    color: COLORS.silver, 
    fontSize: typography.fontSize.sm, 
    fontWeight: '600', 
    marginHorizontal: spacing.lg,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  form: { marginBottom: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.md },
  halfInput: { flex: 1, marginBottom: spacing.md },
  field: { marginBottom: spacing.md },
  label: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.sm, 
    marginBottom: spacing.xs 
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: spacing.md,
  },
  inputIcon: { marginRight: spacing.sm },
  input: {
    flex: 1,
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    paddingVertical: spacing.md,
  },
  registerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  registerButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginRight: spacing.xs,
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: { color: COLORS.silver, fontSize: typography.fontSize.sm },
  loginLinkText: { color: COLORS.accent, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold },
});
