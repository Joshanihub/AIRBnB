import React, { useState, useRef } from 'react';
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
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function LoginScreen({ navigation }) {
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

  const normalizePhone = (input) => {
    let cleaned = input.replace(/\D/g, '');
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    if (cleaned.startsWith('254')) return cleaned;
    return `254${cleaned}`;
  };

  const handleRequestOtp = async () => {
    const fullPhone = normalizePhone(phone);
    if (fullPhone.length !== 12) {
      Alert.alert("Invalid Phone", "Please enter a valid phone number.");
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/phone/request-otp`, { phone: fullPhone });
      setStep(2);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpValue = otp.join('');
    const fullPhone = normalizePhone(phone);
    if (otpValue.length < 6) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/phone/verify`, { phone: fullPhone, otp: otpValue });
      const { token, user } = res.data;
      await AsyncStorage.setItem('token', token);
      if (user.role === 'admin') navigation.replace('MainTabs');
      else navigation.replace('MainTabs', { screen: 'Explore' });
    } catch (err) {
      Alert.alert("Login Failed", err.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/auth/email/login`, { email, password });
      const { token, user } = res.data;
      await AsyncStorage.setItem('token', token);
      if (user.role === 'admin') navigation.replace('MainTabs');
      else navigation.replace('MainTabs', { screen: 'Explore' });
    } catch (err) {
      Alert.alert("Error", "Invalid email or password");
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
            <TouchableOpacity 
              style={[styles.tab, method === 'phone' && { backgroundColor: accentColor }]}
              onPress={() => { setMethod('phone'); setStep(1); }}
            >
              <Text style={[styles.tabText, method === 'phone' && styles.activeTabText]}>Phone</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, method === 'email' && { backgroundColor: accentColor }]}
              onPress={() => { setMethod('email'); setStep(1); }}
            >
              <Text style={[styles.tabText, method === 'email' && styles.activeTabText]}>Email</Text>
            </TouchableOpacity>
          </View>

          {method === 'phone' ? (
            <View>
              {step === 1 ? (
                <>
                  <AppInput 
                    label={isAdminLogin ? "Business Phone" : "Your Phone"}
                    placeholder="712345678"
                    icon={Phone}
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                  />
                  <TouchableOpacity 
                    style={[styles.submitBtn, { backgroundColor: accentColor }]}
                    onPress={handleRequestOtp}
                    disabled={loading}
                  >
                    <Text style={styles.submitBtnText}>Send Verification</Text>
                    <ChevronRight color={COLORS.cream} size={20} />
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.otpText}>Enter 6-digit code sent to your phone</Text>
                  <View style={styles.otpContainer}>
                    {otp.map((digit, i) => (
                      <TextInput
                        key={i}
                        ref={(ref) => (otpInputs.current[i] = ref)}
                        style={[styles.otpInputBox, digit ? { borderColor: accentColor } : {}]}
                        maxLength={1}
                        keyboardType="number-pad"
                        value={digit}
                        onChangeText={(v) => handleOtpChange(v, i)}
                        onKeyPress={({ nativeEvent }) => {
                          if (nativeEvent.key === 'Backspace' && !otp[i] && i > 0) otpInputs.current[i - 1].focus();
                        }}
                      />
                    ))}
                  </View>
                  <TouchableOpacity 
                    style={[styles.submitBtn, { backgroundColor: accentColor }]}
                    onPress={handleVerifyOtp}
                    disabled={loading}
                  >
                    <Text style={styles.submitBtnText}>Verify & Sign In</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ) : (
            <View>
              <AppInput 
                label={isAdminLogin ? "Manager Email" : "Email"}
                placeholder="admin@joshbnb.com"
                icon={Mail}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
              <AppInput 
                label="Password"
                placeholder="••••••••"
                icon={Lock}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity 
                style={[styles.submitBtn, { backgroundColor: accentColor }]}
                onPress={handleEmailLogin}
                disabled={loading}
              >
                <Text style={styles.submitBtnText}>{isAdminLogin ? "Access Console" : "Sign In"}</Text>
              </TouchableOpacity>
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
  submitBtn: { height: 64, borderRadius: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  submitBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold', marginRight: 8 },
  switchBtn: { marginTop: 32, alignItems: 'center' },
  switchBtnText: { color: COLORS.accent, fontSize: 13, fontWeight: 'bold' },
  otpText: { color: COLORS.silver, fontSize: 12, textAlign: 'center', marginBottom: 20, opacity: 0.6 },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  otpInputBox: { width: '14%', aspectSquare: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', color: COLORS.cream, fontSize: 24, fontWeight: 'bold', textAlign: 'center' }
});
