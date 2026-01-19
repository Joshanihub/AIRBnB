import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { User, Mail, Phone, Lock, ChevronRight, Building2 } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function RegisterScreen({ navigation, route }) {
  // Check if we should default to Admin mode (passed from Profile)
  const defaultAdmin = route.params?.isAdmin || false;

  const [isAdmin, setIsAdmin] = useState(defaultAdmin);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    business_name: ''
  });

  useEffect(() => {
    if (route.params?.isAdmin !== undefined) {
      setIsAdmin(route.params.isAdmin);
    }
  }, [route.params]);

  const accentColor = isAdmin ? '#3b82f6' : COLORS.accent;

  const handleRegister = async () => {
    if (!formData.email || !formData.phone || !formData.password) {
      Alert.alert("Missing Fields", "Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        phone: formData.phone.startsWith('254') ? formData.phone : `254${formData.phone}`,
        password: formData.password,
        role: isAdmin ? 'admin' : 'client',
        business_name: isAdmin ? formData.business_name : null,
        security_question: "What is your favorite color?", // Default for quick registration
        security_answer: "Blue"
      };

      const res = await axios.post(`${API_URL}/auth/register`, payload);
      
      if (res.status === 201) {
        Alert.alert("Success", "Account created successfully!");
        navigation.replace('MainTabs');
      }
    } catch (err) {
      Alert.alert("Registration Failed", err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Join AIRBnb</Text>
            <Text style={styles.subtitle}>Start your journey into premium comfort.</Text>
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tab, !isAdmin && { backgroundColor: COLORS.accent }]}
              onPress={() => setIsAdmin(false)}
            >
              <Text style={[styles.tabText, !isAdmin && styles.activeTabText]}>Guest</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tab, isAdmin && { backgroundColor: '#3b82f6' }]}
              onPress={() => setIsAdmin(true)}
            >
              <Text style={[styles.tabText, isAdmin && styles.activeTabText]}>Manager</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <AppInput 
                label="First Name"
                placeholder="John"
                icon={User}
                value={formData.firstName}
                onChangeText={(t) => setFormData({...formData, firstName: t})}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppInput 
                label="Last Name"
                placeholder="Doe"
                icon={User}
                value={formData.lastName}
                onChangeText={(t) => setFormData({...formData, lastName: t})}
              />
            </View>
          </View>

          {isAdmin && (
            <AppInput 
              label="Business Name"
              placeholder="e.g. Serengeti Villas"
              icon={Building2}
              value={formData.business_name}
              onChangeText={(t) => setFormData({...formData, business_name: t})}
            />
          )}

          <AppInput 
            label="Email Address"
            placeholder="john@example.com"
            icon={Mail}
            keyboardType="email-address"
            value={formData.email}
            onChangeText={(t) => setFormData({...formData, email: t})}
          />

          <AppInput 
            label="Phone Number"
            placeholder="712345678"
            icon={Phone}
            keyboardType="phone-pad"
            value={formData.phone}
            onChangeText={(t) => setFormData({...formData, phone: t})}
          />

          <AppInput 
            label="Password"
            placeholder="••••••••"
            icon={Lock}
            secureTextEntry
            value={formData.password}
            onChangeText={(t) => setFormData({...formData, password: t})}
          />

          <TouchableOpacity 
            style={[styles.submitBtn, { backgroundColor: accentColor }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.cream} />
            ) : (
              <>
                <Text style={styles.submitBtnText}>Create Account</Text>
                <ChevronRight color={COLORS.cream} size={20} />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already a member? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={[styles.linkText, { color: accentColor }]}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingVertical: 60 },
  card: { backgroundColor: COLORS.glass, borderRadius: 40, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  header: { alignItems: 'center', marginBottom: 24 },
  title: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold', letterSpacing: -1 },
  subtitle: { color: COLORS.silver, fontSize: 13, textAlign: 'center', marginTop: 4, opacity: 0.6 },
  tabContainer: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 4, marginBottom: 24 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  tabText: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  activeTabText: { color: COLORS.cream },
  row: { flexDirection: 'row' },
  submitBtn: { height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10, gap: 8 },
  submitBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  footerText: { color: COLORS.silver, fontSize: 13, opacity: 0.6 },
  linkText: { fontSize: 13, fontWeight: 'bold' }
});
