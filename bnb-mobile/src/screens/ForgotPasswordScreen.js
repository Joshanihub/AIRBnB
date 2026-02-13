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
import { Mail, ChevronLeft, ArrowRight, ShieldCheck } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setStep] = useState(false);

  const handleSubmit = async () => {
    if (!email) return;
    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/forgot-password`, { email });
      setStep(true);
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Could not send reset code. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          <TouchableOpacity 
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft color={COLORS.silver} size={20} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          {!submitted ? (
            <>
              <View style={styles.header}>
                <Text style={styles.title}>Forgot Password</Text>
                <Text style={styles.subtitle}>
                  Enter your verified email and we&apos;ll send a one-time code to reset your password.
                </Text>
              </View>

              <AppInput 
                label="Registered Email"
                placeholder="name@example.com"
                icon={Mail}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />

              <TouchableOpacity 
                style={styles.submitBtn}
                onPress={handleSubmit}
                disabled={loading}
              >
                <Text style={styles.submitBtnText}>Send OTP</Text>
                <ArrowRight color={COLORS.cream} size={20} />
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.success}>
              <View style={styles.iconCircle}>
                <ShieldCheck color="#4ade80" size={40} />
              </View>
              <Text style={styles.title}>Secure Link Sent</Text>
              <Text style={styles.subtitle}>
                If an account exists for {email}, you will receive a 6-digit OTP shortly.
              </Text>
              <TouchableOpacity 
                onPress={() => navigation.navigate('ResetPassword', { email })}
                style={styles.returnBtn}
              >
                <Text style={styles.returnText}>Continue to Reset</Text>
              </TouchableOpacity>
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
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 32 },
  backText: { color: COLORS.silver, fontSize: 14, fontWeight: 'bold' },
  header: { marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1, textAlign: 'center' },
  subtitle: { color: COLORS.silver, fontSize: 14, textAlign: 'center', marginTop: 12, opacity: 0.6, lineHeight: 22 },
  submitBtn: { backgroundColor: COLORS.accent, height: 64, borderRadius: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 16 },
  submitBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  success: { alignItems: 'center', py: 20 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(74, 222, 128, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  returnBtn: { marginTop: 32 },
  returnText: { color: COLORS.accent, fontSize: 14, fontWeight: 'bold', textDecorationLine: 'underline' }
});
