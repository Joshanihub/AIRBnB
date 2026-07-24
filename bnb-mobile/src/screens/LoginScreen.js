/**
 * LoginScreen - User authentication
 * Refactored for stability and proper rendering
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { 
  Phone, 
  Mail, 
  ChevronRight, 
  Lock, 
  Eye, 
  EyeOff,
  User,
  AlertCircle,
  CheckCircle,
} from 'lucide-react-native';
import { handleAuthSuccess } from '../utils/authRedirect';
import supabase from '../lib/supabase';import { Colors } from '../constants/colors';


const { width, height } = Dimensions.get('window');

// =============================================================================
// THEME CONSTANTS (Self-contained)
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  primary: Colors.brand,
  success: Colors.success,
  error: Colors.error,
};

const spacing = { 
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32 
};

const borderRadius = { 
  sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32, full: 9999 
};

const typography = {
  fontSize: { 
    xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30 
  },
  fontWeight: { 
    normal: '400', medium: '500', semibold: '600', bold: '700', black: '900' 
  },
};

// =============================================================================
// SAFE IMPORTS
// =============================================================================
let useAuth = null;
let useTranslation = null;
let Button = null;
let Input = null;
let WebBrowser = null;
let AuthSession = null;
let Constants = null;
let GoogleSignin = null;
let statusCodes = null;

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
  Button = require('../components/ui/Button').default;
  Input = require('../components/ui/Input').default;
} catch (e) {
  console.log('UI components not available');
}

try {
  const googleSigninModule = require('@react-native-google-signin/google-signin');
  GoogleSignin = googleSigninModule.default;
  statusCodes = googleSigninModule.statusCodes;
} catch (e) {
  console.log('Google Sign-In not available:', e.message);
}

// =============================================================================
// FALLBACK COMPONENTS
// =============================================================================
function FallbackInput({ 
  label, 
  placeholder, 
  value, 
  onChangeText, 
  secureTextEntry, 
  keyboardType, 
  autoCapitalize,
  leftIcon,
  rightIcon,
  style 
}) {
  return (
    <View style={[styles.fallbackInputContainer, style]}>
      {label && <Text style={styles.fallbackInputLabel}>{label}</Text>}
      <View style={styles.fallbackInputRow}>
        {leftIcon && <View style={styles.fallbackInputIcon}>{leftIcon}</View>}
        <TextInput
          style={[styles.fallbackInput, leftIcon && { paddingLeft: 44 }]}
          placeholder={placeholder}
          placeholderTextColor={COLORS.silver}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
        />
        {rightIcon && <View style={styles.fallbackInputRightIcon}>{rightIcon}</View>}
      </View>
    </View>
  );
}

function FallbackButton({ 
  children, 
  onPress, 
  disabled, 
  loading, 
  variant, 
  size, 
  style 
}) {
  return (
    <TouchableOpacity
      style={[
        styles.fallbackButton,
        variant === 'primary' && styles.fallbackButtonPrimary,
        size === 'lg' && styles.fallbackButtonLarge,
        disabled && styles.fallbackButtonDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.cream} size="small" />
      ) : typeof children === 'string' ? (
        <Text style={styles.fallbackButtonText}>{children}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function LoginScreen() {
  const navigation = useNavigation();
  
  // State declarations
  const [method, setMethod] = useState('phone');
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const otpInputs = useRef([]);
  
  // Translation context - moved to top to avoid conditional hook calls
  const translationContext = useTranslation();
  const t = translationContext?.t || ((key) => {
    // Fallback translation function
    const translations = {
      'auth.sign_in': 'Sign In',
      'auth.sign_in_cancelled': 'Sign In Cancelled',
      'auth.you_cancelled': 'You cancelled the sign in process',
      'auth.google_sign_in': 'Google Sign In',
      'auth.failed_google': 'Failed to sign in with Google',
      'auth.missing_fields': 'Missing Fields',
      'auth.enter_both': 'Please enter both email and password',
      'auth.unauthorized': 'Unauthorized',
      'auth.invalid_credentials': 'Invalid credentials',
      'auth.login_failed': 'Login Failed',
      'auth.invalid_phone': 'Invalid Phone Number',
      'auth.enter_valid_phone': 'Please enter a valid phone number',
      'auth.code_sent': 'Code Sent',
      'auth.check_phone': 'Please check your phone for the verification code',
      'auth.failed_send_code': 'Failed to send verification code',
      'auth.error': 'Error',
      'auth.invalid_input': 'Invalid Input',
      'auth.enter_complete_code': 'Please enter the complete verification code',
      'auth.invalid_code': 'Invalid verification code',
      'auth.verification_failed': 'Verification Failed',
      'auth.continue_with_google': 'Continue with Google',
      'auth.or': 'OR',
      'auth.phone': 'Phone',
      'auth.email': 'Email',
      'auth.get_code': 'Get Code',
      'auth.verify': 'Verify',
    };
    return translations[key] || key;
  });

  // Auth context - moved to top to avoid conditional hook calls  
  const authContext = useAuth();
  const login = authContext?.login;
  const signInWithEmail = authContext?.signInWithEmail;
  const requestPhoneOtp = authContext?.requestPhoneOtp;
  const verifyPhoneOtp = authContext?.verifyPhoneOtp;
  const currentToken = authContext?.token;
  const authLoading = authContext?.loading;

  const InputComponent = Input || FallbackInput;
  const ButtonComponent = Button || FallbackButton;

  useEffect(() => {
    if (currentToken && !authLoading && navigation) {
      // Handle redirect to intended destination after login
      handleAuthSuccess(navigation);
    }
  }, [currentToken, authLoading, navigation]);

  // Configure Google Sign-In
  useEffect(() => {
    if (GoogleSignin) {
      GoogleSignin.configure({
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
        offlineAccess: false,
      });
    }
  }, []);

  const handleLoginSuccess = useCallback(async (data) => {
    if (login) {
      await login(data.accessToken || data.token, '', data.user);
    }
  }, [login]);

  const handleGoogleLogin = async () => {
    if (!GoogleSignin || !supabase) {
      Alert.alert(
        'Google Sign-In Not Available', 
        'Google Sign-In requires Supabase mobile auth and a development build. Please use email sign-in for testing.',
        [{ text: 'OK', style: 'default' }]
      );
      return;
    }

    setLoading(true);
    try {
      // Check if device supports Google Play Services
      await GoogleSignin.hasPlayServices();
      
      // Sign in with Google
      const userInfo = await GoogleSignin.signIn();
      
      if (!userInfo || !userInfo.idToken) {
        throw new Error('Failed to get user info from Google Sign-In');
      }

      const { error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: userInfo.idToken,
      });
      if (error) throw error;
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        Alert.alert(t('auth.sign_in_cancelled'), t('auth.you_cancelled'));
      } else if (error.code === statusCodes.IN_PROGRESS) {
        Alert.alert('Google Sign-In', 'Sign-in is already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        Alert.alert('Google Sign-In', 'Google Play Services not available');
      } else {
        Alert.alert(t('auth.google_sign_in'), t('auth.failed_google'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email || !password) {
      Alert.alert(t('auth.missing_fields'), t('auth.enter_both'));
      return;
    }

    setLoading(true);
    try {
      if (signInWithEmail) {
        const result = await signInWithEmail(email, password);
        const normalizedRole = String(result?.user?.role || '').toUpperCase();
        if (normalizedRole === 'SUPER_ADMIN') {
          Alert.alert(t('auth.unauthorized'), 'Super Admin must use the hidden secure admin login flow.');
          setLoading(false);
          return;
        }
      } else {
        Alert.alert(t('auth.login_failed'), 'Supabase mobile auth is not configured.');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('auth.invalid_credentials');
      Alert.alert(t('auth.login_failed'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    if (!phone || phone.length < 9) {
      Alert.alert(t('auth.invalid_phone'), t('auth.enter_valid_phone'));
      return;
    }

    let fullPhone = phone.replace(/\D/g, '');
    if (fullPhone.startsWith('0')) fullPhone = fullPhone.substring(1);
    if (!fullPhone.startsWith('254')) fullPhone = `254${fullPhone}`;

    setLoading(true);
    try {
      if (!requestPhoneOtp) throw new Error('Supabase phone OTP is not configured in this build.');
      await requestPhoneOtp(`+${fullPhone}`);
      setStep(2);
      Alert.alert(t('auth.code_sent'), t('auth.check_phone'));
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('auth.failed_send_code');
      Alert.alert(t('auth.error'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!phone || otp.some(digit => !digit)) {
      Alert.alert(t('auth.invalid_input'), t('auth.enter_complete_code'));
      return;
    }

    let fullPhone = phone.replace(/\D/g, '');
    if (fullPhone.startsWith('0')) fullPhone = fullPhone.substring(1);
    if (!fullPhone.startsWith('254')) fullPhone = `254${fullPhone}`;

    const otpCode = otp.join('');
    setLoading(true);
    try {
      if (!verifyPhoneOtp) throw new Error('Supabase phone OTP is not configured in this build.');
      await verifyPhoneOtp(`+${fullPhone}`, otpCode);
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('auth.invalid_code');
      Alert.alert(t('auth.verification_failed'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"} 
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('auth.sign_in')}</Text>
          </View>

          {/* Google Button */}
          <TouchableOpacity 
            style={styles.googleBtn} 
            onPress={handleGoogleLogin} 
            disabled={loading}
            activeOpacity={0.8}
          >
            <Image 
              source={{ uri: 'https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png' }} 
              style={styles.googleIcon} 
              alt="Google logo"
            />
            <Text style={styles.googleBtnText}>{t('auth.continue_with_google')}</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t('auth.or')}</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Tab Switcher */}
          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tab, method === 'phone' && styles.tabActive]} 
              onPress={() => { setMethod('phone'); setStep(1); }}
            >
              <Text style={[styles.tabText, method === 'phone' && styles.tabTextActive]}>
                {t('auth.phone')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, method === 'email' && styles.tabActive]} 
              onPress={() => { setMethod('email'); setStep(1); }}
            >
              <Text style={[styles.tabText, method === 'email' && styles.tabTextActive]}>
                {t('auth.email')}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Email Login */}
          {method === 'email' ? (
            <View>
              <InputComponent
                label="Email Address"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon={<Mail size={20} color={COLORS.silver} />}
                style={styles.input}
              />
              <InputComponent
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                leftIcon={<Lock size={20} color={COLORS.silver} />}
                rightIcon={
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    {showPassword ? (
                      <EyeOff size={20} color={COLORS.silver} />
                    ) : (
                      <Eye size={20} color={COLORS.silver} />
                    )}
                  </TouchableOpacity>
                }
                style={styles.input}
              />
              <ButtonComponent
                variant="primary"
                size="lg"
                onPress={handleEmailLogin}
                loading={loading}
                style={styles.loginButton}
              >
                Sign In
              </ButtonComponent>
            </View>
          ) : (
            <View>
              {step === 1 ? (
                <>
                  <View style={styles.phoneInputRow}>
                    <View style={styles.countryCode}>
                      <Text style={styles.codeText}>+254</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <InputComponent 
                        placeholder="712345678" 
                        value={phone} 
                        onChangeText={setPhone} 
                        keyboardType="phone-pad"
                        leftIcon={<Phone size={20} color={COLORS.silver} />}
                        style={styles.input}
                      />
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={styles.submitBtn} 
                    onPress={handleRequestOtp} 
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <View style={styles.btnInner}>
                      {loading ? (
                        <ActivityIndicator color={COLORS.cream} />
                      ) : (
                        <>
                          <Text style={styles.submitBtnText}>{t('auth.get_code')}</Text>
                          <ChevronRight color={COLORS.cream} size={20} />
                        </>
                      )}
                    </View>
                  </TouchableOpacity>
                </>
              ) : (
                <View>
                  <View style={styles.otpContainer}>
                    {otp.map((digit, i) => (
                      <TextInput
                        key={i}
                        ref={ref => (otpInputs.current[i] = ref)}
                        style={styles.otpInputBox}
                        maxLength={1}
                        keyboardType="number-pad"
                        value={digit}
                        onChangeText={v => {
                          const newOtp = [...otp];
                          newOtp[i] = v;
                          setOtp(newOtp);
                          if (v && i < 4) otpInputs.current[i + 1]?.focus();
                        }}
                        onKeyPress={({ nativeEvent }) => {
                          if (nativeEvent.key === 'Backspace' && !digit && i > 0) {
                            otpInputs.current[i - 1]?.focus();
                          }
                        }}
                      />
                    ))}
                  </View>
                  <TouchableOpacity 
                    style={styles.submitBtn} 
                    onPress={handleVerifyOtp} 
                    disabled={loading}
                    activeOpacity={0.8}
                  >
                    <View style={styles.btnInner}>
                      {loading ? (
                        <ActivityIndicator color={COLORS.cream} />
                      ) : (
                        <Text style={styles.submitBtnText}>{t('auth.verify')}</Text>
                      )}
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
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
  loadingContainer: { 
    flex: 1, 
    backgroundColor: COLORS.dark, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  scrollContent: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    padding: spacing.lg 
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.15,
    shadowRadius: 40,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    color: COLORS.cream,
    fontSize: typography.fontSize['2xl'],
    fontWeight: '800',
    letterSpacing: -1,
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: borderRadius.xl,
    padding: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderRadius: borderRadius.lg,
  },
  tabActive: {
    backgroundColor: COLORS.accent,
  },
  tabText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
  },
  tabTextActive: {
    color: COLORS.cream,
  },
  input: {
    marginBottom: spacing.md,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  countryCode: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopLeftRadius: borderRadius.xl,
    borderBottomLeftRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    marginRight: spacing.xs,
  },
  codeText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: '700',
  },
  submitBtn: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.xl,
  },
  submitBtnText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: '700',
    marginRight: spacing.xs,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    gap: spacing.sm,
  },
  otpInputBox: {
    flex: 1,
    height: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    color: COLORS.cream,
    fontSize: typography.fontSize['2xl'],
    fontWeight: '700',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  loginButton: {
    marginTop: spacing.sm,
  },
  // Fallback styles
  fallbackInputContainer: {
    marginBottom: spacing.md,
  },
  fallbackInputLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.xs,
  },
  fallbackInputRow: {
    position: 'relative',
  },
  fallbackInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  fallbackInputIcon: {
    position: 'absolute',
    left: spacing.md,
    top: '50%',
    marginTop: -10,
    zIndex: 1,
  },
  fallbackInputRightIcon: {
    position: 'absolute',
    right: spacing.md,
    top: '50%',
    marginTop: -10,
    zIndex: 1,
  },
  fallbackButton: {
    backgroundColor: COLORS.accent,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackButtonPrimary: {
    backgroundColor: COLORS.accent,
  },
  fallbackButtonLarge: {
    paddingVertical: spacing.lg,
  },
  fallbackButtonDisabled: {
    opacity: 0.5,
  },
  fallbackButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: '700',
  },
});
