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
  Animated,
  Dimensions
} from 'react-native';
import { Phone, Mail, ChevronRight, Lock, Eye, EyeOff, User, ShieldCheck, Sparkles } from 'lucide-react-native';
import { COLORS, colors, spacing, borderRadius, typography, shadows, layout, accessibility } from '../theme';
import { Button, Input, Card } from '../components/ui';
import { apiClient } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import Constants from 'expo-constants';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const { login, token: currentToken, loading: authLoading } = useAuth();
  const { t } = useTranslation();
  const [method, setMethod] = useState('phone');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '']);
  const otpInputs = useRef([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const accentColor = COLORS.accent;
  const googleClientId =
    process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
    Constants.expoConfig?.extra?.googleClientId;

  useEffect(() => {
    if (currentToken && !authLoading) {
      navigation.replace('MainTabs');
    }
  }, [currentToken, authLoading, navigation]);

  // Configure Expo Auth Session
  useEffect(() => {
    if (Platform.OS !== 'web') {
      WebBrowser.warmUpAsync();
      return () => {
        WebBrowser.coolDownAsync();
      };
    }
  }, []);

  const discovery = {
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenEndpoint: 'https://www.googleapis.com/oauth2/v4/token',
    revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
  };

  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: googleClientId || '',
      scopes: ['openid', 'profile', 'email'],
      redirectUri: AuthSession.makeRedirectUri({
        scheme: 'bnb-mobile',
        path: 'auth',
        preferLocalhost: false,
      }),
      responseType: AuthSession.ResponseType.Code,
      extraParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
    discovery
  );

  const handleLoginSuccess = useCallback(async (data) => {
    const token = data.accessToken || data.token;
    const refreshToken = data.refreshToken;
    const user = data.user;
    
    if (!token || !user) {
      throw new Error('Invalid authentication response');
    }
    
    await login(token, refreshToken, user);
  }, [login]);

  const handleGoogleLogin = async () => {
    if (!googleClientId) {
      Alert.alert('Google Sign-In', 'Google client ID is not configured.');
      return;
    }

    setLoading(true);
    try {
      const result = await promptAsync();
      
      if (result.type === 'success') {
        console.log('Google Auth Result:', result);
        
        // For Code response type, we need to exchange the code for tokens
        if (result.params.code) {
          const res = await apiClient.post(`/auth/google/login`, {
            code: result.params.code,
            redirectUri: AuthSession.makeRedirectUri({
              scheme: 'bnb-mobile',
              path: 'auth',
              preferLocalhost: false,
            })
          });
          await handleLoginSuccess(res.data);
        } else if (result.params.id_token) {
          // Fallback to id_token if available
          const res = await apiClient.post(`/auth/google/login`, {
            id_token: result.params.id_token
          });
          await handleLoginSuccess(res.data);
        } else {
          throw new Error('No valid authentication data received');
        }
      } else if (result.type === 'cancel') {
        Alert.alert(t('auth.sign_in_cancelled'), t('auth.you_cancelled'));
      } else {
        console.error('Google Auth Error Result:', result);
        throw new Error('No valid response from Google');
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      Alert.alert(t('auth.google_sign_in'), t('auth.failed_google'));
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
      const res = await apiClient.post(`/auth/login`, {
        email: email.trim().toLowerCase(),
        password
      });

      const normalizedRole = String(res.data?.user?.role || '').toUpperCase();
      if (normalizedRole === 'SUPER_ADMIN') {
        Alert.alert(t('auth.unauthorized'), 'Super Admin must use the hidden secure admin login flow.');
        setLoading(false);
        return;
      }

      await handleLoginSuccess(res.data);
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
      await apiClient.post(`/auth/phone/request-otp`, { phone: fullPhone });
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
      const res = await apiClient.post(`/auth/phone/verify`, { phone: fullPhone, otp: otpCode });

      const normalizedRole = String(res.data?.user?.role || '').toUpperCase();
      if (normalizedRole === 'SUPER_ADMIN') {
        Alert.alert(t('auth.unauthorized'), 'Super Admin must use the hidden secure admin login flow.');
        setLoading(false);
        return;
      }

      await handleLoginSuccess(res.data);
    } catch (err) {
      const errorMessage = err.response?.data?.message || t('auth.invalid_code');
      Alert.alert(t('auth.verification_failed'), errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color={COLORS.accent} /></View>;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{t('auth.sign_in')}</Text>
          </View>

          {/* Google Button */}
          <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleLogin} disabled={loading}>
            <Image 
              source={{ uri: 'https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png' }} 
              style={styles.googleIcon} 
              alt="Google Sign-In"
            />
            <Text style={styles.googleBtnText}>{t('auth.continue_with_google')}</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.line} /><Text style={styles.dividerText}>{t('auth.or')}</Text><View style={styles.line} />
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity style={[styles.tab, method === 'phone' && { backgroundColor: accentColor }]} onPress={() => { setMethod('phone'); setStep(1); }}>
              <Text style={[styles.tabText, method === 'phone' && styles.activeTabText]}>{t('auth.phone')}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, method === 'email' && { backgroundColor: accentColor }]} onPress={() => { setMethod('email'); setStep(1); }}>
              <Text style={[styles.tabText, method === 'email' && styles.activeTabText]}>{t('auth.email')}</Text>
            </TouchableOpacity>
          </View>

          {method === 'email' ? (
            <View>
              <Input
                label="Email Address"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon={<Mail size={20} color={COLORS.silver} />}
                style={styles.input}
              />
              <Input
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                leftIcon={<Lock size={20} color={COLORS.silver} />}
                rightIcon={
                  <TouchableOpacity 
                    onPress={() => setShowPassword(!showPassword)}
                    style={styles.passwordToggle}
                  >
                    {showPassword ? (
                      <EyeOff size={20} color={COLORS.silver} />
                    ) : (
                      <Eye size={20} color={COLORS.silver} />
                    )}
                  </TouchableOpacity>
                }
                style={styles.input}
              />
              <Button
                variant="primary"
                size="lg"
                onPress={handleEmailLogin}
                isLoading={loading}
                style={styles.loginButton}
              >
                Sign In
              </Button>
            </View>
          ) : (
            <View>
              {step === 1 ? (
                <>
                  <View style={styles.phoneInputRow}>
                    <View style={styles.countryCode}><Text style={styles.codeText}>+254</Text></View>
                    <View style={{ flex: 1 }}>
                      <Input 
                        placeholder="712345678" 
                        icon={Phone} 
                        value={phone} 
                        onChangeText={setPhone} 
                        keyboardType="phone-pad" 
                        style={styles.input}
                      />
                    </View>
                  </View>
                  <TouchableOpacity style={styles.submitBtn} onPress={handleRequestOtp} disabled={loading}>
                    <View style={[styles.btnInner, { backgroundColor: accentColor }]}>
                      {loading ? <ActivityIndicator color="#fff" /> : <><Text style={styles.submitBtnText}>{t('auth.get_code')}</Text><ChevronRight color="#fff" size={20} /></>}
                    </View>
                  </TouchableOpacity>
                </>
              ) : (
                <View>
                  <View style={styles.otpContainer}>
                    {otp.map((digit, i) => (
                      <TextInput key={i} ref={ref => (otpInputs.current[i] = ref)} style={styles.otpInputBox} maxLength={1} keyboardType="number-pad" value={digit} onChangeText={v => {
                        const newOtp = [...otp]; newOtp[i] = v; setOtp(newOtp);
                        if (v && i < 5) otpInputs.current[i+1].focus();
                      }} />
                    ))}
                  </View>
                  <TouchableOpacity style={styles.submitBtn} onPress={handleVerifyOtp} disabled={loading}>
                    <View style={[styles.btnInner, { backgroundColor: accentColor }]}>
                      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>{t('auth.verify')}</Text>}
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

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.dark 
  },
  backgroundOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'linear-gradient(135deg, rgba(235, 94, 40, 0.1) 0%, rgba(37, 36, 34, 0.8) 100%)',
  },
  loadingContainer: { 
    flex: 1, 
    backgroundColor: COLORS.dark, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  loadingText: {
    color: COLORS.cream,
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
  },
  scrollContent: { 
    flexGrow: 1, 
    justifyContent: 'center', 
    padding: 24 
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 80,
    height: 80,
    backgroundColor: COLORS.accent,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  logoText: {
    color: COLORS.cream,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 2,
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(235, 94, 40, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(235, 94, 40, 0.3)',
  },
  trustText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '700',
    marginLeft: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  loginCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 32,
    padding: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.15,
    shadowRadius: 40,
    elevation: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  cardTitle: {
    color: COLORS.cream,
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -1,
  },
  badgeContainer: {
    alignItems: 'flex-end',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  aiBadge: {
    backgroundColor: 'rgba(235, 94, 40, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(235, 94, 40, 0.4)',
  },
  badgeText: {
    color: COLORS.accent,
    fontSize: 10,
    fontWeight: '700',
    marginLeft: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  methodToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 6,
    marginBottom: 32,
  },
  methodButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
    borderRadius: 16,
    marginHorizontal: 4,
  },
  activeMethod: {
    backgroundColor: COLORS.accent,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  methodText: {
    color: COLORS.silver,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  activeMethodText: {
    color: COLORS.cream,
  },
  googleButton: {
    height: 56,
    backgroundColor: '#fff',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  googleIcon: { 
    width: 24, 
    height: 24, 
    marginRight: 16 
  },
  googleButtonText: {
    color: '#000', 
    fontWeight: '700', 
    fontSize: 16 
  },
  divider: {
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 32 
  },
  dividerLine: {
    flex: 1, 
    height: 1, 
    backgroundColor: 'rgba(255,255,255,0.1)' 
  },
  dividerText: {
    color: 'rgba(255,255,255,0.4)', 
    fontSize: 12, 
    fontWeight: '600', 
    marginHorizontal: 20,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  formContent: {
    gap: 24,
  },
  input: {
    marginBottom: 8,
  },
  passwordToggle: {
    padding: 4,
  },
  loginButton: {
    marginTop: 8,
  },
  otpLabel: {
    color: COLORS.cream,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 12,
  },
  otpInput: {
    flex: 1,
    height: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    color: COLORS.cream,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
});
