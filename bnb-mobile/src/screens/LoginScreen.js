import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView
} from 'react-native';
import { Phone, Mail, ChevronRight, Lock, ShieldCheck } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';

export default function LoginScreen({ navigation }) {
  const [method, setMethod] = useState('phone');
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [step, setStep] = useState(1);

  const accentColor = isAdminLogin ? '#3b82f6' : COLORS.accent;

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} centerContent={true}>
        <View style={styles.card}>
          <View style={styles.header}>
            {isAdminLogin && (
              <View style={styles.adminBadge}>
                <ShieldCheck color="#3b82f6" size={12} />
                <Text style={styles.adminBadgeText}>Property Manager</Text>
              </View>
            )}
            <Text style={styles.title}>
              {isAdminLogin ? "Admin Console" : "Welcome Back"}
            </Text>
            <Text style={styles.subtitle}>
              {isAdminLogin 
                ? "Manage your properties and bookings in one place." 
                : "Experience premium hospitality again."
              }
            </Text>
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[
                styles.tab, 
                method === 'phone' && { backgroundColor: accentColor }
              ]}
              onPress={() => { setMethod('phone'); setStep(1); }}
            >
              <Text style={[styles.tabText, method === 'phone' && styles.activeTabText]}>Phone Number</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[
                styles.tab, 
                method === 'email' && { backgroundColor: accentColor }
              ]}
              onPress={() => { setMethod('email'); setStep(1); }}
            >
              <Text style={[styles.tabText, method === 'email' && styles.activeTabText]}>Email Address</Text>
            </TouchableOpacity>
          </View>

          {method === 'phone' ? (
            <View>
              {step === 1 ? (
                <>
                  <AppInput 
                    label="Business Phone"
                    placeholder="712345678"
                    icon={Phone}
                    keyboardType="phone-pad"
                  />
                  <TouchableOpacity 
                    style={[styles.submitBtn, { backgroundColor: accentColor }]}
                    onPress={() => setStep(2)}
                  >
                    <Text style={styles.submitBtnText}>Send Verification</Text>
                    <ChevronRight color={COLORS.cream} size={20} />
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.otpText}>Enter 6-digit code sent to your phone</Text>
                  <View style={styles.otpContainer}>
                    {[...Array(6)].map((_, i) => (
                      <View key={i} style={styles.otpBox}>
                        <AppInput style={styles.otpInput} maxLength={1} keyboardType="number-pad" />
                      </View>
                    ))}
                  </View>
                  <TouchableOpacity 
                    style={[styles.submitBtn, { backgroundColor: accentColor }]}
                    onPress={() => navigation.replace('MainTabs')}
                  >
                    <Text style={styles.submitBtnText}>Verify & Sign In</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          ) : (
            <View>
              <AppInput 
                label="Email"
                placeholder="admin@yourbusiness.com"
                icon={Mail}
                keyboardType="email-address"
              />
              <AppInput 
                label="Password"
                placeholder="••••••••"
                icon={Lock}
                secureTextEntry
              />
              <TouchableOpacity 
                style={[styles.submitBtn, { backgroundColor: accentColor }]}
                onPress={() => navigation.replace('MainTabs')}
              >
                <Text style={styles.submitBtnText}>Access Console</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity 
            style={styles.switchBtn}
            onPress={() => setIsAdminLogin(!isAdminLogin)}
          >
            <Text style={styles.switchBtnText}>
              {isAdminLogin ? "Switch to Guest Login" : "Are you a Property Manager?"}
            </Text>
            {!isAdminLogin && <Text style={{ color: COLORS.accent, fontWeight: 'bold' }}> Login here</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.linkText}>Create one for free</Text>
            </TouchableOpacity>
          </View>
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
  adminBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(59, 130, 246, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(59, 130, 246, 0.2)' },
  adminBadgeText: { color: '#3b82f6', fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', marginLeft: 4, letterSpacing: 1 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1, textAlign: 'center' },
  subtitle: { color: COLORS.silver, fontSize: 14, textAlign: 'center', marginTop: 8, opacity: 0.6 },
  tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, padding: 4, marginBottom: 32 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 16 },
  tabText: { color: COLORS.silver, fontSize: 13, fontWeight: 'bold' },
  activeTabText: { color: COLORS.cream },
  submitBtn: { height: 64, borderRadius: 24, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 16 },
  submitBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold', marginRight: 8 },
  switchBtn: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  switchBtnText: { color: COLORS.silver, fontSize: 13, opacity: 0.6 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  footerText: { color: COLORS.silver, fontSize: 13, opacity: 0.6 },
  linkText: { color: COLORS.accent, fontSize: 13, fontWeight: 'bold' },
  otpText: { color: COLORS.silver, fontSize: 14, textAlign: 'center', marginBottom: 20, opacity: 0.7 },
  otpContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  otpBox: { width: '15%' },
  otpInput: { padding: 0, textAlign: 'center', fontSize: 20 }
});
