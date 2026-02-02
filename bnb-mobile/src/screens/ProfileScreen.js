import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Platform,
  ActivityIndicator,
  TextInput
} from 'react-native';
import {
  User,
  ShieldCheck,
  Calendar,
  CreditCard,
  Camera,
  LogOut,
  Trash2,
  Building2,
  Lock,
  CheckCircle2,
  ArrowRight
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { useAuth } from '../hooks/useAuth';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function ProfileScreen({ navigation }) {
  const { user: authUser, logout, token } = useAuth();
  const [user, setUser] = useState({
    name: 'Guest',
    email: '',
    phone: '',
    role: 'client'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (authUser) {
      setUser(authUser);
    }
  }, [authUser]);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const res = await axios.patch(`${API_URL}/auth/profile`, user, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.status === 200) {
        Alert.alert("Success", "Your profile has been synchronized.");
        setIsEditing(false);
      }
    } catch (err) {
      Alert.alert("Error", "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      Alert.alert("Image Selected", "Uploading to secure storage...");
    }
  };

  const handleSignOut = () => {
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel" },
      { text: "Log Out", onPress: () => { logout(); navigation.replace('Login'); }, style: 'destructive' }
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Identity */}
        <View style={styles.header}>
          <View style={styles.avatarWrapper}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' }} 
              style={styles.avatar} 
            />
            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <Camera color={COLORS.cream} size={16} />
            </TouchableOpacity>
            {user.role === 'admin' && (
              <View style={styles.adminBadge}>
                <ShieldCheck color={COLORS.cream} size={14} />
              </View>
            )}
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userRole}>{user.role === 'admin' ? 'BnB Owner / Admin' : 'Registered Client'}</Text>
        </View>

        {/* Admin Dashboard Entry */}
        {user.role === 'admin' && (
          <TouchableOpacity
            style={styles.adminEntry}
            onPress={() => navigation.navigate('AdminAssets')}
          >
            <View style={styles.adminIconBox}>
               <Building2 color={COLORS.accent} size={24} />
            </View>
            <View style={{flex: 1}}>
              <Text style={styles.adminEntryTitle}>Manage My Properties</Text>
              <Text style={styles.adminEntrySub}>Access dashboard and statistics</Text>
            </View>
            <ArrowRight color={COLORS.silver} size={20} opacity={0.3} />
          </TouchableOpacity>
        )}

        {/* Become Owner Section */}
        {user.role === 'client' && (
          <View style={styles.becomeOwnerPanel}>
            <TouchableOpacity
              style={styles.upgradeCard}
              onPress={() => navigation.navigate('Register', { isAdmin: true })}
            >
              <View style={styles.upgradeInfo}>
                <Text style={styles.upgradeTitle}>Host Your Stay</Text>
                <Text style={styles.upgradeDesc}>Turn your property into earnings.</Text>
              </View>
              <View style={styles.upgradeBtn}>
                 <Text style={styles.upgradeBtnText}>Get Started</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Action Tabs */}
        <View style={styles.tabGrid}>
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('MyBookings')}>
            <Calendar color={COLORS.accent} size={24} />
            <Text style={styles.tabLabel}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem}>
            <CreditCard color={COLORS.accent} size={24} />
            <Text style={styles.tabLabel}>Payments</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('SecurityCenter')}>
            <Lock color={COLORS.accent} size={24} />
            <Text style={styles.tabLabel}>Security</Text>
          </TouchableOpacity>
        </View>

        {/* Profile Settings */}
        <View style={styles.glassPanel}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>Account Settings</Text>
            <TouchableOpacity onPress={() => setIsEditing(!isEditing)}>
              <Text style={styles.editLink}>{isEditing ? 'Cancel' : 'Edit'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <AppInput label="Full Name" value={user.name} editable={isEditing} onChangeText={(t) => {
              setUser({...user, name: t});
            }} />
            <AppInput label="Email" value={user.email} editable={isEditing} onChangeText={(t) => {
              setUser({...user, email: t});
            }} />
            <AppInput label="Phone" value={user.phone} editable={isEditing} onChangeText={(t) => {
              setUser({...user, phone: t});
            }} />
          </View>

          {isEditing && (
            <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate} disabled={loading}>
              <CheckCircle2 color={COLORS.cream} size={20} />
              <Text style={styles.saveBtnText}>Save Profile</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
            <LogOut color={COLORS.silver} size={20} opacity={0.5} />
            <Text style={styles.signOutText}>Sign Out of Device</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { paddingBottom: 100 },
  header: { paddingTop: 80, alignItems: 'center', marginBottom: 32 },
  avatarWrapper: { position: 'relative', marginBottom: 20 },
  avatar: { width: 120, height: 120, borderRadius: 40, borderWidth: 4, borderColor: 'rgba(255,255,255,0.05)' },
  cameraBtn: { position: 'absolute', top: -10, right: -10, backgroundColor: COLORS.glass, width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  adminBadge: { position: 'absolute', bottom: -5, right: -5, backgroundColor: COLORS.accent, width: 32, height: 32, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: COLORS.dark },
  userName: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  userRole: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2, opacity: 0.4, marginTop: 4 },
  adminEntry: { marginHorizontal: 24, marginBottom: 24, backgroundColor: COLORS.accent + '15', borderRadius: 24, padding: 20, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.accent + '30' },
  adminIconBox: { width: 50, height: 50, borderRadius: 16, backgroundColor: COLORS.accent + '10', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  adminEntryTitle: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  adminEntrySub: { color: COLORS.silver, fontSize: 12, opacity: 0.5 },
  becomeOwnerPanel: { marginHorizontal: 24, marginBottom: 32 },
  upgradeCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  upgradeTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginBottom: 4 },
  upgradeDesc: { color: COLORS.silver, fontSize: 13, opacity: 0.6 },
  upgradeBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  upgradeBtnText: { color: COLORS.cream, fontSize: 12, fontWeight: 'bold' },
  tabGrid: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 32 },
  tabItem: { width: '30%', backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, paddingVertical: 20, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', gap: 8 },
  tabLabel: { color: COLORS.silver, fontSize: 11, fontWeight: 'bold' },
  glassPanel: { marginHorizontal: 24, backgroundColor: COLORS.glass, borderRadius: 32, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  panelTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  editLink: { color: COLORS.accent, fontSize: 13, fontWeight: 'bold' },
  saveBtn: { backgroundColor: COLORS.accent, height: 60, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 10 },
  saveBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  footer: { marginTop: 20, paddingHorizontal: 24 },
  signOutBtn: { height: 60, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10 },
  signOutText: { color: COLORS.silver, fontSize: 14, fontWeight: 'bold', opacity: 0.6 }
});
