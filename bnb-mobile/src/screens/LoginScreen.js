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
  Image
} from 'react-native';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { API_URL, apiClient } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';

export default function LoginScreen({ navigation }) {
  const { login, token: currentToken, loading: authLoading } = useAuth();
  const [method, setMethod] = useState('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);

  const accentColor = isAdminLogin ? '#3b82f6' : COLORS.accent;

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
      clientId: '178552645252-5va3fukavgp6mu3a5g9qur2i4sm9hfht.apps.googleusercontent.com',
      scopes: ['openid', 'profile', 'email'],
      redirectUri: AuthSession.makeRedirectUri({
        scheme: 'bnb-mobile',
        path: 'auth',
      }),
      responseType: AuthSession.ResponseType.IdToken,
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
    setLoading(true);
    try {
      const result = await promptAsync();
      
      if (result.type === 'success' && result.params.id_token) {
        const res = await apiClient.post(`/auth/google/login`, {
          idToken: result.params.id_token
        });
        await handleLoginSuccess(res.data);
      } else if (result.type === 'cancel') {
        Alert.alert('Sign In Cancelled', 'You cancelled the sign in flow.');
      } else {
        throw new Error('No valid response from Google');
      }
    } catch (error) {
      console.error('Google Sign-In Error:', error);
      Alert.alert('Google Sign In', 'Failed to sign in with Google. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email || !password) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await apiClient.post(`/auth/login`, { 
        email: email.trim().toLowerCase(), 
        password 
      });
      
      if (isAdminLogin && res.data.user.role !== 'admin') {
        Alert.alert("Unauthorized", "Admin access only.");
        setLoading(false);
        return;
      }
      
      await handleLoginSuccess(res.data);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Invalid credentials";
      Alert.alert("Login Failed", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    if (!phone || phone.length < 9) {
      Alert.alert('Invalid Phone', 'Please enter a valid phone number.');
      return;
    }
    
    let fullPhone = phone.replace(/\D/g, '');
    if (fullPhone.startsWith('0')) fullPhone = fullPhone.substring(1);
    if (!fullPhone.startsWith('254')) fullPhone = `254${fullPhone}`;

    setLoading(true);
    try {
      await apiClient.post(`/auth/phone/request-otp`, { phone: fullPhone });
      setStep(2);
      Alert.alert('Code Sent', 'Please check your phone for the verification code.');
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Failed to send verification code";
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!phone || otp.some(digit => !digit)) {
      Alert.alert('Invalid Input', 'Please enter the complete verification code.');
      return;
    }
    
    let fullPhone = phone.replace(/\D/g, '');
    if (fullPhone.startsWith('0')) fullPhone = fullPhone.substring(1);
    if (!fullPhone.startsWith('254')) fullPhone = `254${fullPhone}`;

    const otpCode = otp.join('');
    setLoading(true);
    try {
      const res = await apiClient.post(`/auth/phone/verify`, { phone: fullPhone, otp: otpCode });
      
      if (isAdminLogin && res.data.user.role !== 'admin') {
        Alert.alert("Unauthorized", "Admin access only.");
        setLoading(false);
        return;
      }
      
      await handleLoginSuccess(res.data);
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Invalid verification code";
      Alert.alert("Verification Failed", errorMessage);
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
            {isAdminLogin && (
              <View style={styles.adminBadge}>
                <ShieldCheck color="#3b82f6" size={12} />
                <Text style={styles.adminBadgeText}>Property Manager</Text>
              </View>
            )}
            <Text style={styles.title}>{isAdminLogin ? "Manager Login" : "Sign In"}</Text>
          </View>

          {/* Google Button */}
          <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleLogin} disabled={loading}>
            <Image source={{ uri: 'https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png' }} style={styles.googleIcon} />
            <Text style={styles.googleBtnText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.line} /><Text style={styles.dividerText}>OR</Text><View style={styles.line} />
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity style={[styles.tab, method === 'phone' && { backgroundColor: accentColor }]} onPress={() => { setMethod('phone'); setStep(1); }}>
              <Text style={[styles.tabText, method === 'phone' && styles.activeTabText]}>Phone</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, method === 'email' && { backgroundColor: accentColor }]} onPress={() => { setMethod('email'); setStep(1); }}>
              <Text style={[styles.tabText, method === 'email' && styles.activeTabText]}>Email</Text>
            </TouchableOpacity>
          </View>

          {method === 'email' ? (
            <View>
              <AppInput label="Email" placeholder="user@example.com" icon={Mail} value={email} onChangeText={setEmail} autoCapitalize="none" />
              <AppInput label="Password" placeholder="••••••••" icon={Lock} secureTextEntry value={password} onChangeText={setPassword} />
              <TouchableOpacity style={styles.submitBtn} onPress={handleEmailLogin} disabled={loading}>
                <View style={[styles.btnInner, { backgroundColor: accentColor }]}>
                  {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Login</Text>}
                </View>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              {step === 1 ? (
                <>
                  <View style={styles.phoneInputRow}>
                    <View style={styles.countryCode}><Text style={styles.codeText}>+254</Text></View>
                    <View style={{ flex: 1 }}><AppInput placeholder="712345678" icon={Phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" /></View>
                  </View>
                  <TouchableOpacity style={styles.submitBtn} onPress={handleRequestOtp} disabled={loading}>
                    <View style={[styles.btnInner, { backgroundColor: accentColor }]}>
                      {loading ? <ActivityIndicator color="#fff" /> : <><Text style={styles.submitBtnText}>Get Code</Text><ChevronRight color="#fff" size={20} /></>}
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
                      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitBtnText}>Verify</Text>}
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.switchBtn} onPress={() => setIsAdminLogin(!isAdminLogin)}>
            <Text style={styles.switchBtnText}>{isAdminLogin ? "Switch to Guest" : "Are you a Property Manager?"}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  loadingContainer: { flex: 1, backgroundColor: COLORS.dark, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  card: { backgroundColor: COLORS.glass, borderRadius: 30, padding: 25, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  header: { alignItems: 'center', marginBottom: 25 },
  adminBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(59, 130, 246, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginBottom: 8 },
  adminBadgeText: { color: '#3b82f6', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', marginLeft: 4 },
  title: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold' },
  googleBtn: { height: 55, backgroundColor: '#fff', borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  googleIcon: { width: 20, height: 20, marginRight: 12 },
  googleBtnText: { color: '#000', fontWeight: 'bold', fontSize: 15 },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  line: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.1)' },
  dividerText: { color: 'rgba(255,255,255,0.3)', fontSize: 10, fontWeight: 'bold', marginHorizontal: 15 },
  tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, padding: 4, marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  tabText: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  activeTabText: { color: COLORS.cream },
  submitBtn: { height: 55, marginTop: 10 },
  btnInner: { flex: 1, borderRadius: 15, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginRight: 5 },
  phoneInputRow: { flexDirection: 'row', gap: 10 },
  countryCode: { height: 58, width: 60, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  codeText: { color: COLORS.cream, fontWeight: 'bold' },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  otpInputBox: { width: '14%', aspectSquare: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, color: COLORS.cream, fontSize: 20, fontWeight: 'bold', textAlign: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  switchBtn: { marginTop: 25, alignItems: 'center' },
  switchBtnText: { color: COLORS.accent, fontSize: 12, fontWeight: 'bold' }
});
