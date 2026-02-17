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
  ArrowRight,
  Heart
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, colors, spacing, borderRadius, typography, shadows, layout, accessibility } from '../theme';
import { AppInput } from '../components/common/AppInput';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { API_URL } from '../config/api';
import { authAPI } from '../services/api';
import { useSubscription } from '../hooks/useSubscription';
import { AuthGuard } from '../components/AuthGuard';

export default function ProfileScreen({ navigation }) {
  const { user: authUser, logout, token } = useAuth();
  const { subscription, getCurrentPlan, getStatus } = useSubscription();
  const { t } = useTranslation();
  const [user, setUser] = useState({
    name: 'Guest',
    email: '',
    phone: '',
    role: 'client'
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const normalizedRole = String(user.role || '').toLowerCase();
  const isHost = normalizedRole === 'host';
  const isSuperAdmin = normalizedRole === 'super_admin';
  const isClient = normalizedRole === 'client';

  useEffect(() => {
    if (authUser) {
      setUser(authUser);
    }
  }, [authUser]);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const res = await authAPI.updateProfile(user, token);
      if (res.status === 200) {
        Alert.alert(t('success.success'), t('success.profile_synchronized'));
        setIsEditing(false);
      }
    } catch (err) {
      Alert.alert(t('errors.error'), t('errors.failed_update_profile'));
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
      Alert.alert(t('success.image_selected'), t('success.uploading_to_storage'));
    }
  };

  const handleSignOut = () => {
    Alert.alert(t('alerts.sign_out'), t('alerts.choose_option'), [
      { text: t('alerts.cancel') },
      { 
        text: t('alerts.sign_out'), 
        onPress: () => { 
          logout(); 
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        }, 
        style: 'destructive' 
      },
      { 
        text: "Switch Account", 
        onPress: () => { 
          logout(); 
          navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        }
      }
    ]);
  };

  // Guest view when not authenticated
  if (!token || !authUser) {
    return (
      <View style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Guest Header */}
          <View style={styles.header}>
            <View style={styles.avatarWrapper}>
              <View style={[styles.avatar, styles.guestAvatar]}>
                <User color={COLORS.silver} size={48} />
              </View>
            </View>
            <Text style={styles.userName}>Guest User</Text>
            <Text style={styles.userRole}>Browse as guest</Text>
          </View>

          {/* Sign In Prompt */}
          <View style={styles.glassPanel}>
            <View style={styles.signInPrompt}>
              <Lock color={COLORS.accent} size={32} />
              <Text style={styles.signInTitle}>Sign In to Unlock Features</Text>
              <Text style={styles.signInDescription}>
                Create an account to book properties, save favorites, and manage your reservations.
              </Text>
              <View style={styles.signInButtons}>
                <AuthGuard navigation={navigation} feature="access your profile">
                  <TouchableOpacity style={styles.primaryBtn}>
                    <Text style={styles.primaryBtnText}>Sign In</Text>
                  </TouchableOpacity>
                </AuthGuard>
                <AuthGuard navigation={navigation} feature="create an account">
                  <TouchableOpacity style={styles.secondaryBtn}>
                    <Text style={styles.secondaryBtnText}>Create Account</Text>
                  </TouchableOpacity>
                </AuthGuard>
              </View>
            </View>
          </View>

          {/* Features Available with Account */}
          <View style={styles.featuresPanel}>
            <Text style={styles.featuresTitle}>What you get with an account:</Text>
            <View style={styles.featureItem}>
              <Calendar color={COLORS.silver} size={20} />
              <Text style={styles.featureText}>View booking history</Text>
            </View>
            <View style={styles.featureItem}>
              <Heart color={COLORS.silver} size={20} />
              <Text style={styles.featureText}>Save favorite properties</Text>
            </View>
            <View style={styles.featureItem}>
              <CreditCard color={COLORS.silver} size={20} />
              <Text style={styles.featureText}>Secure payment processing</Text>
            </View>
            <View style={styles.featureItem}>
              <Building2 color={COLORS.silver} size={20} />
              <Text style={styles.featureText}>List your own properties</Text>
            </View>
          </View>

        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Identity */}
        <View style={styles.header}>
          <View style={styles.avatarWrapper}>
            <Image 
              source={{ uri: user.avatar_url || `https://ui-avatars.com/api/?name=${user.name}&background=EB5E28&color=fff` }} 
              style={styles.avatar}
              accessible={true}
              accessibilityLabel={`Profile picture of ${user.name}`}
              accessibilityRole="image"
            />
            <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
              <Camera color={COLORS.cream} size={16} />
            </TouchableOpacity>
            {(isHost || isSuperAdmin) && (
              <View style={styles.adminBadge}>
                <ShieldCheck color={COLORS.cream} size={14} />
              </View>
            )}
          </View>
          <Text style={styles.userName}>{user.name}</Text>
          <Text style={styles.userRole}>{isHost || isSuperAdmin ? 'Host Account' : 'Registered Client'}</Text>
        </View>

        {/* Admin Dashboard Entry */}
        {(isHost || isSuperAdmin) && (
          <TouchableOpacity
            style={styles.adminEntry}
            onPress={() => {
              const parent = navigation.getParent?.();
              if (isSuperAdmin) {
                parent?.navigate('Rooms');
              } else {
                parent?.navigate('My Rooms');
              }
            }}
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
        {isClient && (
          <View style={styles.becomeOwnerPanel}>
            <TouchableOpacity
              style={styles.upgradeCard}
              onPress={() => navigation.navigate('Subscription')}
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
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Subscription')}>
            <CreditCard color={COLORS.accent} size={24} />
            <Text style={styles.tabLabel}>Plans</Text>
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
            <Text style={styles.signOutText}>Sign Out or Switch Account</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.dark 
  },
  scrollContent: { 
    paddingBottom: spacing[25] 
  },
  header: { 
    paddingTop: spacing[20], 
    alignItems: 'center', 
    marginBottom: spacing[8] 
  },
  avatarWrapper: { 
    position: 'relative', 
    marginBottom: spacing[5] 
  },
  avatar: { 
    width: layout.touchTarget.comfortable * 2.5, 
    height: layout.touchTarget.comfortable * 2.5, 
    borderRadius: borderRadius['3xl'], 
    borderWidth: spacing[1], 
    borderColor: colors.glassMorphism?.border || 'rgba(255,255,255,0.05)',
    ...shadows.lg,
  },
  cameraBtn: { 
    position: 'absolute', 
    top: -spacing[3], 
    right: -spacing[3], 
    backgroundColor: COLORS.glass, 
    width: layout.touchTarget.min, 
    height: layout.touchTarget.min, 
    borderRadius: borderRadius.lg, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: colors.glassMorphism?.border || 'rgba(255,255,255,0.1)',
    ...shadows.md,
  },
  adminBadge: { 
    position: 'absolute', 
    bottom: -spacing[2], 
    right: -spacing[2], 
    backgroundColor: COLORS.accent, 
    width: layout.touchTarget.min - 4, 
    height: layout.touchTarget.min - 4, 
    borderRadius: borderRadius.lg, 
    justifyContent: 'center', 
    alignItems: 'center', 
    borderWidth: spacing[1], 
    borderColor: COLORS.dark,
    ...shadows.md,
  },
  userName: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize['4xl'], 
    fontWeight: typography.fontWeight.bold, 
    letterSpacing: -1,
    marginBottom: spacing[1],
  },
  userRole: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.xs, 
    fontWeight: typography.fontWeight.bold, 
    textTransform: 'uppercase', 
    letterSpacing: 2, 
    opacity: 0.4, 
    marginTop: spacing[1] 
  },
  adminEntry: { 
    marginHorizontal: spacing[6], 
    marginBottom: spacing[6], 
    backgroundColor: colors.glassMorphism?.accentLow || 'rgba(235, 94, 40, 0.15)', 
    borderRadius: borderRadius['2xl'], 
    padding: spacing[5], 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: colors.glassMorphism?.accentLow || 'rgba(235, 94, 40, 0.3)',
    ...shadows.md,
  },
  adminIconBox: { 
    width: layout.touchTarget.comfortable + 6, 
    height: layout.touchTarget.comfortable + 6, 
    borderRadius: borderRadius.xl, 
    backgroundColor: colors.glassMorphism?.accentLow || 'rgba(235, 94, 40, 0.1)', 
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: spacing[4] 
  },
  adminEntryTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.base, 
    fontWeight: typography.fontWeight.bold 
  },
  adminEntrySub: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.xs, 
    opacity: 0.5 
  },
  becomeOwnerPanel: { 
    marginHorizontal: spacing[6], 
    marginBottom: spacing[8] 
  },
  upgradeCard: { 
    backgroundColor: colors.glassMorphism?.background || 'rgba(64, 61, 57, 0.65)', 
    borderRadius: borderRadius['2xl'], 
    padding: spacing[5], 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    borderWidth: 1, 
    borderColor: colors.glassMorphism?.border || 'rgba(255,255,255,0.05)',
    ...shadows.md,
  },
  upgradeTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.lg, 
    fontWeight: typography.fontWeight.bold, 
    marginBottom: spacing[1] 
  },
  upgradeDesc: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.sm, 
    opacity: 0.6 
  },
  upgradeBtn: { 
    backgroundColor: COLORS.accent, 
    paddingHorizontal: spacing[4], 
    paddingVertical: spacing[3], 
    borderRadius: borderRadius.lg,
    minWidth: layout.touchTarget.comfortable * 2,
  },
  upgradeBtnText: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.xs, 
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
  },
  tabGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: spacing[6], 
    marginBottom: spacing[8] 
  },
  tabItem: { 
    width: '30%', 
    backgroundColor: colors.glassMorphism?.background || 'rgba(64, 61, 57, 0.65)', 
    borderRadius: borderRadius['2xl'], 
    paddingVertical: spacing[5], 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: colors.glassMorphism?.border || 'rgba(255,255,255,0.05)',
    gap: spacing[2],
  },
  tabLabel: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.xs, 
    fontWeight: typography.fontWeight.bold 
  },
  glassPanel: { 
    marginHorizontal: spacing[6], 
    backgroundColor: colors.glassMorphism?.background || 'rgba(64, 61, 57, 0.65)', 
    borderRadius: borderRadius['3xl'], 
    padding: spacing[6], 
    borderWidth: 1, 
    borderColor: colors.glassMorphism?.border || 'rgba(255,255,255,0.05)',
    ...shadows.md,
  },
  panelHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: spacing[6] 
  },
  panelTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.lg, 
    fontWeight: typography.fontWeight.bold 
  },
  editLink: { 
    color: COLORS.accent, 
    fontSize: typography.fontSize.sm, 
    fontWeight: typography.fontWeight.bold 
  },
  saveBtn: { 
    backgroundColor: COLORS.accent, 
    height: layout.component.button.large, 
    borderRadius: borderRadius.xl, 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    gap: spacing[3], 
    marginTop: spacing[3],
    ...shadows.md,
  },
  saveBtnText: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.base, 
    fontWeight: typography.fontWeight.bold 
  },
  footer: { 
    marginTop: spacing[5], 
    paddingHorizontal: spacing[6] 
  },
  signOutBtn: { 
    height: layout.component.button.large, 
    borderRadius: borderRadius.xl, 
    borderWidth: 1, 
    borderColor: colors.glassMorphism?.border || 'rgba(255,255,255,0.05)', 
    flexDirection: 'row', 
    justifyContent: 'center', 
    alignItems: 'center', 
    gap: spacing[3] 
  },
  signOutText: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.sm, 
    fontWeight: typography.fontWeight.bold, 
    opacity: 0.6 
  },
  
  // Guest interface styles
  guestAvatar: { backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  signInPrompt: { alignItems: 'center', paddingVertical: 20 },
  signInTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginTop: 16, marginBottom: 8 },
  signInDescription: { color: COLORS.silver, fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24, opacity: 0.7 },
  signInButtons: { width: '100%', gap: 12 },
  primaryBtn: { backgroundColor: COLORS.accent, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  primaryBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  secondaryBtn: { backgroundColor: 'transparent', borderRadius: 16, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.accent },
  secondaryBtnText: { color: COLORS.accent, fontSize: 16, fontWeight: 'bold' },
  featuresPanel: { marginHorizontal: 24, marginTop: 24 },
  featuresTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  featureItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  featureText: { color: COLORS.silver, fontSize: 14, marginLeft: 12 }
});
