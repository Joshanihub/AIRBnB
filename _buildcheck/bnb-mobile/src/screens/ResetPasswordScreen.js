import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert
} from 'react-native';
import { Lock, ChevronLeft, CheckCircle2 } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import axios from 'axios';
import { API_URL } from '../config/api';

export default function ResetPasswordScreen({ route, navigation }) {
  const { email } = route.params || {};
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleReset = async () => {
    if (!email || !otp.trim()) {
      Alert.alert("Error", "Email and OTP are required.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      Alert.alert("Security", "Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/security/reset-password`, { email, otp: otp.trim(), newPassword: password });
      setSuccess(true);
      setTimeout(() => navigation.replace('Login'), 3000);
    } catch (err) {
      Alert.alert("Link Expired", "This reset link is no longer valid. Please request a new one.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          {!success ? (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>Secure Reset</Text>
                <Text style={styles.subtitle}>Create a new strong password for your account.</Text>
              </View>

              <AppInput 
                label="Email"
                placeholder="name@example.com"
                value={email || ''}
                editable={false}
              />

              <AppInput 
                label="OTP Code"
                placeholder="6-digit code"
                value={otp}
                onChangeText={setOtp}
                keyboardType="numeric"
              />

              <AppInput 
                label="New Password"
                placeholder="••••••••"
                icon={Lock}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <AppInput 
                label="Confirm New Password"
                placeholder="••••••••"
                icon={Lock}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />

              <TouchableOpacity 
                style={styles.submitBtn}
                onPress={handleReset}
                disabled={loading}
              >
                <Text style={styles.submitBtnText}>Update Password</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.success}>
              <View style={styles.iconCircle}>
                <CheckCircle2 color="#4ade80" size={40} />
              </View>
              <Text style={styles.title}>Updated!</Text>
              <Text style={styles.subtitle}>Your account is now secure. Redirecting to login...</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  card: { backgroundColor: COLORS.glass, borderRadius: 40, padding: 32, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  header: { marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1, textAlign: 'center' },
  subtitle: { color: COLORS.silver, fontSize: 14, textAlign: 'center', marginTop: 12, opacity: 0.6, lineHeight: 22 },
  submitBtn: { backgroundColor: COLORS.accent, height: 64, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  submitBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  success: { alignItems: 'center', py: 20 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(74, 222, 128, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 24 }
});
