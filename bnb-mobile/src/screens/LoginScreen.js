import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  Alert
} from 'react-native';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck, Fingerprint } from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function LoginScreen({ navigation }) {
  const [method, setMethod] = useState('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasBiometrics, setHasBiometrics] = useState(false);
  
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpInputs = useRef([]);

  const accentColor = isAdminLogin ? '#3b82f6' : COLORS.accent;

  useEffect(() => {
    checkBiometrics();
  }, []);

  const checkBiometrics = async () => {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    setHasBiometrics(hasHardware && isEnrolled);
  };

  const normalizePhone = (input) => {
    let cleaned = input.replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    if (cleaned.startsWith('254')) return cleaned;
    return `254${cleaned}`;
  };

  const handleBiometricLogin = async () => {
    const savedEmail = await AsyncStorage.getItem('user_email');
    const savedToken = await AsyncStorage.getItem('biometric_token');

    if (!savedEmail || !savedToken) {
      Alert.alert("Biometrics Not Enrolled", "Please login with password first to enable biometric access.");
      return;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticating your session...',
      fallbackLabel: 'Use Password',
    });

    if (result.success) {
      setLoading(true);
      try {
        const res = await axios.post(`${API_URL}/auth/biometric/login`, {
          email: savedEmail,
          biometricToken: savedToken
        });
        if (res.data.token) {
          await AsyncStorage.setItem('token', res.data.token);
          navigation.replace('MainTabs');
        }
      } catch (err) {
        Alert.alert("Authentication Failed", "Device link is no longer valid.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEmailLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/email/login`, { email: cleanEmail, password });
      const { token, user } = res.data;
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      await AsyncStorage.setItem('user_email', cleanEmail);

      if (hasBiometrics) {
        Alert.alert(
          "Enable Biometrics?",
          "Would you like to use Fingerprint/Face ID for faster logins?",
          [
            { text: "Later", onPress: () => navigation.replace('MainTabs') },
            { text: "Enable", onPress: async () => {
              const bioToken = Math.random().toString(36).substring(7);
              await axios.post(`${API_URL}/auth/biometric/enroll`, 
                { biometricToken: bioToken },
                { headers: { Authorization: `Bearer ${token}` }}
              );
              await AsyncStorage.setItem('biometric_token', bioToken);
              navigation.replace('MainTabs');
            }}
          ]
        );
      } else {
        navigation.replace('MainTabs');
      }
    } catch (err) {
      Alert.alert("Login Failed", "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    const fullPhone = normalizePhone(phone);
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/phone/request-otp`, { phone: fullPhone });
      setStep(2);
    } catch (err) {
      Alert.alert("Error", "Failed to send verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const fullPhone = normalizePhone(phone);
    const otpCode = otp.join('');
    if (otpCode.length !== 6) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/phone/verify`, { phone: fullPhone, otp: otpCode });
      const { token, user } = res.data;
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      navigation.replace('MainTabs');
    } catch (err) {
      Alert.alert("Verification Failed", "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (value, index) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < 5) otpInputs.current[index + 1].focus();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <View style={styles.header}>
            {isAdminLogin && (
              <View style={styles.adminBadge}>
                <ShieldCheck color="#3b82f6" size={12} />
                <Text style={styles.adminBadgeText}>Property Manager</Text>
              </View>
            )}
            <Text style={styles.title}>{isAdminLogin ? "Admin Console" : "Welcome Back"}</Text>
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
              <AppInput label={isAdminLogin ? "Manager Email" : "Email"} placeholder="admin@joshbnb.com" icon={Mail} value={email} onChangeText={setEmail} keyboardType="email-address" />
              <AppInput label="Password" placeholder="••••••••" icon={Lock} secureTextEntry value={password} onChangeText={setPassword} />
              
              <TouchableOpacity style={styles.forgotBtn} onPress={() => navigation.navigate('ForgotPassword')}>
                <Text style={[styles.forgotText, { color: accentColor }]}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.submitBtn, { backgroundColor: accentColor }]} onPress={handleEmailLogin} disabled={loading}>
                <Text style={styles.submitBtnText}>{isAdminLogin ? "Access Console" : "Sign In"}</Text>
              </TouchableOpacity>

              {/* Biometric login disabled - backend endpoints not implemented */}
              {/* {hasBiometrics && (
                <TouchableOpacity style={styles.bioBtn} onPress={handleBiometricLogin}>
                  <Fingerprint color={accentColor} size={32} opacity={0.8} />
                  <Text style={styles.bioText}>Use Biometrics</Text>
                </TouchableOpacity>
              )} */}
            </View>
          ) : (
            <View>
              {step === 1 ? (
                <>
                  <View style={styles.phoneInputRow}>
                    <View style={styles.countryCode}><Text style={styles.codeText}>+254</Text></View>
                    <View style={{ flex: 1 }}>
                      <AppInput placeholder="712345678" icon={Phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                    </View>
                  </View>
                  <TouchableOpacity style={[styles.submitBtn, { backgroundColor: accentColor }]} onPress={handleRequestOtp} disabled={loading}>
                    <Text style={styles.submitBtnText}>Send Verification</Text>
                    <ChevronRight color={COLORS.cream} size={20} />
                  </TouchableOpacity>
                </>
              ) : (
                <View>
                  <View style={styles.otpContainer}>
                    {otp.map((digit, i) => (
                      <TextInput key={i} ref={ref => (otpInputs.current[i] = ref)} style={styles.otpInputBox} maxLength={1} keyboardType="number-pad" value={digit} onChangeText={v => handleOtpChange(v, i)} />
                    ))}
                  </View>
                  <TouchableOpacity style={[styles.submitBtn, { backgroundColor: accentColor }]} onPress={handleVerifyOtp} disabled={loading}>
                    <Text style={styles.submitBtnText}>Verify & Sign In</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.switchBtn} onPress={() => setIsAdminLogin(!isAdminLogin)}>
            <Text style={styles.switchBtnText}>{isAdminLogin ? "Switch to Guest Login" : "Are you a Property Manager?"}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  card: { backgroundColor: COLORS.glass, borderRadius: 40, padding: 32, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  header: { alignItems: 'center', marginBottom: 32 },
  adminBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(59, 130, 246, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginBottom: 12 },
  adminBadgeText: { color: '#3b82f6', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', marginLeft: 4 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', textAlign: 'center' },
  tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 4, marginBottom: 32 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 16 },
  tabText: { color: COLORS.silver, fontSize: 13, fontWeight: 'bold' },
  activeTabText: { color: COLORS.cream },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: 20 },
  forgotText: { fontSize: 12, fontWeight: 'bold' },
  submitBtn: { height: 64, borderRadius: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  submitBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold', marginRight: 8 },
  bioBtn: { marginTop: 32, alignItems: 'center', gap: 12 },
  bioText: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  phoneInputRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  countryCode: { height: 58, width: 65, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  codeText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 14 },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  otpInputBox: { width: '14%', aspectSquare: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', color: COLORS.cream, fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  switchBtn: { marginTop: 32, alignItems: 'center' },
  switchBtnText: { color: COLORS.accent, fontSize: 13, fontWeight: 'bold' }
});
