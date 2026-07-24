/**
 * ProfileScreen - User profile and settings
 * Refactored for stability and proper rendering
 */

import React, { useState, useEffect } from 'react';import { Colors } from '../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import {
  User,
  ShieldCheck,
  Calendar,
  CreditCard,
  Camera,
  LogOut,
  Building2,
  Lock,
  CheckCircle2,
  ArrowRight,
  Heart,
} from 'lucide-react-native';

// =============================================================================
// THEME CONSTANTS (Self-contained to prevent import errors)
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  primary: Colors.brand,
  success: Colors.success,
  error: Colors.error,
};

const spacing = { 
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 16: 64, 20: 80, 25: 100 
};

const borderRadius = { 
  sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32, '3xl': 48, full: 9999 
};

const typography = {
  fontSize: { 
    xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48 
  },
  fontWeight: { 
    normal: '400', medium: '500', semibold: '600', bold: '700', black: '900' 
  },
};

const shadows = {
  md: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
};

const layout = {
  touchTarget: { min: 44, comfortable: 48 }
};

const componentSizes = {
  button: { small: 36, medium: 44, large: 52 },
  card: { large: { height: 300 } }
};

// =============================================================================
// SAFE IMPORTS
// =============================================================================
let useAuth = null;
let useTranslation = null;
let useSubscription = null;
let AppInput = null;
let AuthGuard = null;
let authAPI = null;

try {
  useAuth = require('../hooks/useAuth').useAuth;
} catch (e) {
  console.log('useAuth not available');
}

try {
  useTranslation = require('../hooks/useTranslation').useTranslation;
} catch (e) {
  console.log('useTranslation not available');
}

try {
  useSubscription = require('../hooks/useSubscription').useSubscription;
} catch (e) {
  console.log('useSubscription not available');
}

try {
  AppInput = require('../components/common/AppInput').AppInput;
} catch (e) {
  console.log('AppInput not available');
}

try {
  AuthGuard = require('../components/AuthGuard').AuthGuard;
} catch (e) {
  console.log('AuthGuard not available');
}

try {
  authAPI = require('../services/api').authAPI;
} catch (e) {
  console.log('authAPI not available');
}

// =============================================================================
// FALLBACK INPUT COMPONENT
// =============================================================================
function FallbackInput({ label, value, onChangeText, editable, placeholder }) {
  return (
    <View style={styles.inputContainer}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        style={[styles.input, !editable && styles.inputDisabled]}
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        placeholder={placeholder}
        placeholderTextColor={COLORS.silver}
      />
    </View>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function ProfileScreen({ navigation }) {
  // Safe hooks usage
  const [user, setUser] = useState({
    name: 'Guest',
    email: 'guest@example.com',
    phone: '',
    role: 'client'
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(null);

  // Translation fallback
  let t = (key) => {
    const translations = {
      'success.success': 'Success',
      'success.profile_synchronized': 'Your profile has been synchronized.',
      'errors.error': 'Error',
      'errors.failed_update_profile': 'Failed to update profile.',
      'success.image_selected': 'Image Selected',
      'success.uploading_to_storage': 'Uploading to secure storage...',
      'alerts.sign_out': 'Sign Out',
      'alerts.choose_option': 'Choose an option:',
      'alerts.cancel': 'Cancel',
    };
    return translations[key] || key;
  };

  // Try to use hooks
  let authContext = null;
  let subscriptionContext = null;

  try {
    if (useAuth) {
      authContext = useAuth();
    }
  } catch (e) {
    console.log('useAuth error:', e);
  }

  try {
    if (useTranslation) {
      const translationContext = useTranslation();
      if (translationContext && translationContext.t) {
        t = translationContext.t;
      }
    }
  } catch (e) {
    console.log('useTranslation error:', e);
  }

  try {
    if (useSubscription) {
      subscriptionContext = useSubscription();
    }
  } catch (e) {
    console.log('useSubscription error:', e);
  }

  // Use auth context if available
  useEffect(() => {
    if (authContext?.user) {
      setUser(authContext.user);
    }
    if (authContext?.token) {
      setToken(authContext.token);
    }
  }, [authContext?.user, authContext?.token]);

  const normalizedRole = String(user.role || '').toLowerCase();
  const isHost = normalizedRole === 'host';
  const isSuperAdmin = normalizedRole === 'super_admin';
  const isClient = normalizedRole === 'client';
  const isAuthenticated = token && authContext?.user;

  const handleUpdate = async () => {
    setLoading(true);
    try {
      if (authAPI && token) {
        const res = await authAPI.updateProfile(user, token);
        if (res.status === 200) {
          Alert.alert(t('success.success'), t('success.profile_synchronized'));
          setIsEditing(false);
        }
      } else {
        // Mock success
        Alert.alert(t('success.success'), t('success.profile_synchronized'));
        setIsEditing(false);
      }
    } catch (err) {
      Alert.alert(t('errors.error'), t('errors.failed_update_profile'));
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(t('alerts.sign_out'), t('alerts.choose_option'), [
      { text: t('alerts.cancel') },
      { 
        text: t('alerts.sign_out'), 
        onPress: () => { 
          if (authContext?.logout) {
            authContext.logout();
          }
          navigation?.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        }, 
        style: 'destructive' 
      },
      { 
        text: "Switch Account", 
        onPress: () => { 
          if (authContext?.logout) {
            authContext.logout();
          }
          navigation?.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          });
        }
      }
    ]);
  };

  const InputComponent = AppInput || FallbackInput;

  // Guest view when not authenticated
  if (!isAuthenticated) {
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
                <TouchableOpacity 
                  style={styles.primaryBtn}
                  onPress={() => navigation?.navigate('Login')}
                >
                  <Text style={styles.primaryBtnText}>Sign In</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.secondaryBtn}
                  onPress={() => navigation?.navigate('Register')}
                >
                  <Text style={styles.secondaryBtnText}>Create Account</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Features Available */}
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

  // Authenticated view
  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Identity */}
        <View style={styles.header}>
          <View style={styles.avatarWrapper}>
            <Image 
              source={{ uri: user.avatar_url || `https://ui-avatars.com/api/?name=${user.name || 'User'}&background=EB5E28&color=fff` }} 
              style={styles.avatar}
              accessible={true}
              accessibilityLabel={`Profile picture of ${user.name}`}
              accessibilityRole="image"
            />
            <TouchableOpacity style={styles.cameraBtn}>
              <Camera color={COLORS.cream} size={16} />
            </TouchableOpacity>
            {(isHost || isSuperAdmin) && (
              <View style={styles.adminBadge}>
                <ShieldCheck color={COLORS.cream} size={14} />
              </View>
            )}
          </View>
          <Text style={styles.userName}>{user.name || 'User'}</Text>
          <Text style={styles.userRole}>{isHost || isSuperAdmin ? 'Host Account' : 'Registered Client'}</Text>
        </View>

        {/* Admin Dashboard Entry */}
        {(isHost || isSuperAdmin) && (
          <TouchableOpacity
            style={styles.adminEntry}
            onPress={() => navigation?.navigate('HostDashboard')}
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
              onPress={() => navigation?.navigate('Subscription')}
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
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation?.navigate('Bookings')}>
            <Calendar color={COLORS.accent} size={24} />
            <Text style={styles.tabLabel}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation?.navigate('Subscription')}>
            <CreditCard color={COLORS.accent} size={24} />
            <Text style={styles.tabLabel}>Plans</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={() => navigation?.navigate('SecurityCenter')}>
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
            <InputComponent 
              label="Full Name" 
              value={user.name} 
              editable={isEditing} 
              onChangeText={(text) => setUser({...user, name: text})} 
            />
            <InputComponent 
              label="Email" 
              value={user.email} 
              editable={isEditing} 
              onChangeText={(text) => setUser({...user, email: text})} 
            />
            <InputComponent 
              label="Phone" 
              value={user.phone} 
              editable={isEditing} 
              onChangeText={(text) => setUser({...user, phone: text})} 
            />
          </View>

          {isEditing && (
            <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate} disabled={loading}>
              {loading ? (
                <ActivityIndicator color={COLORS.cream} size="small" />
              ) : (
                <>
                  <CheckCircle2 color={COLORS.cream} size={20} />
                  <Text style={styles.saveBtnText}>Save Profile</Text>
                </>
              )}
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

// =============================================================================
// STYLES
// =============================================================================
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
    borderColor: 'rgba(255,255,255,0.05)',
    ...shadows.lg,
  },
  guestAvatar: { 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    justifyContent: 'center', 
    alignItems: 'center' 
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
    borderColor: 'rgba(255,255,255,0.1)',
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
    backgroundColor: 'rgba(235, 94, 40, 0.15)', 
    borderRadius: borderRadius['2xl'], 
    padding: spacing[5], 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: 'rgba(235, 94, 40, 0.3)',
    ...shadows.md,
  },
  adminIconBox: { 
    width: layout.touchTarget.comfortable + 6, 
    height: layout.touchTarget.comfortable + 6, 
    borderRadius: borderRadius.xl, 
    backgroundColor: 'rgba(235, 94, 40, 0.1)', 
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
    backgroundColor: 'rgba(64, 61, 57, 0.65)', 
    borderRadius: borderRadius['2xl'], 
    padding: spacing[5], 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
    ...shadows.md,
  },
  upgradeInfo: {
    flex: 1,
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
    backgroundColor: 'rgba(64, 61, 57, 0.65)', 
    borderRadius: borderRadius['2xl'], 
    paddingVertical: spacing[5], 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
    gap: spacing[2],
  },
  tabLabel: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.xs, 
    fontWeight: typography.fontWeight.bold 
  },
  glassPanel: { 
    marginHorizontal: spacing[6], 
    backgroundColor: 'rgba(64, 61, 57, 0.65)', 
    borderRadius: borderRadius['3xl'], 
    padding: spacing[6], 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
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
  form: {
    gap: spacing[4],
  },
  inputContainer: {
    marginBottom: spacing[4],
  },
  inputLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginBottom: spacing[2],
  },
  input: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  inputDisabled: {
    opacity: 0.6,
  },
  saveBtn: { 
    backgroundColor: COLORS.accent, 
    height: componentSizes.button.large, 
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
    height: componentSizes.button.large, 
    borderRadius: borderRadius.xl, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)', 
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
  signInPrompt: { 
    alignItems: 'center', 
    paddingVertical: 20 
  },
  signInTitle: { 
    color: COLORS.cream, 
    fontSize: 20, 
    fontWeight: 'bold', 
    marginTop: 16, 
    marginBottom: 8 
  },
  signInDescription: { 
    color: COLORS.silver, 
    fontSize: 14, 
    textAlign: 'center', 
    lineHeight: 20, 
    marginBottom: 24, 
    opacity: 0.7 
  },
  signInButtons: { 
    width: '100%', 
    gap: 12 
  },
  primaryBtn: { 
    backgroundColor: COLORS.accent, 
    borderRadius: 16, 
    paddingVertical: 16, 
    alignItems: 'center' 
  },
  primaryBtnText: { 
    color: COLORS.cream, 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  secondaryBtn: { 
    backgroundColor: 'transparent', 
    borderRadius: 16, 
    paddingVertical: 16, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: COLORS.accent 
  },
  secondaryBtnText: { 
    color: COLORS.accent, 
    fontSize: 16, 
    fontWeight: 'bold' 
  },
  featuresPanel: { 
    marginHorizontal: 24, 
    marginTop: 24 
  },
  featuresTitle: { 
    color: COLORS.cream, 
    fontSize: 18, 
    fontWeight: 'bold', 
    marginBottom: 16 
  },
  featureItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  featureText: { 
    color: COLORS.silver, 
    fontSize: 14, 
    marginLeft: 12 
  }
});
