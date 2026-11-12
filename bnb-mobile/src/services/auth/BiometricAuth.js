/**
 * Biometric Authentication - World-class security with biometrics
 * Touch ID, Face ID, and fingerprint authentication using Expo Local Authentication
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Linking,
  ActivityIndicator,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';import { Colors } from '../../constants/colors';

import { 
  Fingerprint, 
  FaceIcon, 
  Shield, 
  Lock, 
  Unlock,
  AlertTriangle,
  CheckCircle,
  Settings,
} from 'lucide-react-native';

// =============================================================================
// BIOMETRIC CONTEXT
// =============================================================================
const BiometricContext = createContext();

// =============================================================================
// BIOMETRIC TYPES
// =============================================================================
export const BIOMETRIC_TYPES = {
  TOUCH_ID: 'Touch ID',
  FACE_ID: 'Face ID',
  FINGERPRINT: 'Fingerprint',
  BIOMETRICS: 'Biometrics',
};

export const BIOMETRIC_ERRORS = {
  NOT_AVAILABLE: 'NOT_AVAILABLE',
  NOT_ENROLLED: 'NOT_ENROLLED',
  USER_CANCELLED: 'USER_CANCELLED',
  SYSTEM_CANCEL: 'SYSTEM_CANCEL',
  PASSCODE_NOT_SET: 'PASSCODE_NOT_SET',
  AUTHENTICATION_FAILED: 'AUTHENTICATION_FAILED',
  TIMEOUT: 'TIMEOUT',
  LOCKOUT: 'LOCKOUT',
};

// =============================================================================
// BIOMETRIC REDUCER
// =============================================================================
const biometricReducer = (state, action) => {
  switch (action.type) {
    case 'SET_AVAILABLE':
      return {
        ...state,
        isAvailable: action.payload.available,
        supportedTypes: action.payload.types || [],
        error: null,
      };
    
    case 'SET_ENROLLED':
      return {
        ...state,
        isEnrolled: action.payload,
        error: null,
      };
    
    case 'SET_AUTHENTICATING':
      return {
        ...state,
        isAuthenticating: action.payload,
        error: null,
      };
    
    case 'SET_AUTHENTICATED':
      return {
        ...state,
        isAuthenticated: action.payload,
        isAuthenticating: false,
        error: null,
        lastAuthTime: Date.now(),
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isAuthenticating: false,
      };
    
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    
    case 'SET_ATTEMPTS':
      return {
        ...state,
        failedAttempts: action.payload,
      };
    
    case 'RESET':
      return {
        ...state,
        isAuthenticated: false,
        isAuthenticating: false,
        error: null,
        failedAttempts: 0,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// BIOMETRIC PROVIDER
// =============================================================================
export const BiometricProvider = ({ children }) => {
  const [state, dispatch] = useReducer(biometricReducer, {
    isAvailable: false,
    isEnrolled: false,
    isAuthenticated: false,
    isAuthenticating: false,
    supportedTypes: [],
    error: null,
    settings: {
      enabled: false,
      requireOnLogin: false,
      requireOnPayment: false,
      timeout: 30,
      maxAttempts: 3,
    },
    failedAttempts: 0,
    lastAuthTime: null,
  });

  // Check biometric availability
  const checkBiometricAvailability = useCallback(async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
      
      let available = hasHardware && isEnrolled;
      let types = [];
      
      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
        types.push(BIOMETRIC_TYPES.FACE_ID);
      }
      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        types.push(BIOMETRIC_TYPES.TOUCH_ID);
      }
      if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        types.push(BIOMETRIC_TYPES.BIOMETRICS);
      }
      
      dispatch({
        type: 'SET_AVAILABLE',
        payload: { available, types },
      });
      
      return { available, types };
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      dispatch({
        type: 'SET_AVAILABLE',
        payload: { available: false, types: [] },
      });
      return { available: false, types: [] };
    }
  }, []);

  // Check if user is enrolled
  const checkBiometricEnrollment = useCallback(async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      
      if (hasHardware && isEnrolled) {
        dispatch({ type: 'SET_ENROLLED', payload: true });
        return true;
      }
      
      dispatch({ type: 'SET_ENROLLED', payload: false });
      return false;
    } catch (error) {
      console.error('Error checking biometric enrollment:', error);
      dispatch({ type: 'SET_ENROLLED', payload: false });
      return false;
    }
  }, []);

  // Authenticate with biometrics
  const authenticate = useCallback(async (reason = 'Authenticate to continue') => {
    if (!state.isAvailable || !state.isEnrolled) {
      throw new Error('Biometrics not available or not enrolled');
    }
    
    if (state.failedAttempts >= state.settings.maxAttempts) {
      throw new Error('Too many failed attempts. Please try again later.');
    }
    
    dispatch({ type: 'SET_AUTHENTICATING', payload: true });
    
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
        fallbackLabel: 'Use passcode',
      });
      
      if (result.success) {
        dispatch({ type: 'SET_AUTHENTICATED', payload: true });
        dispatch({ type: 'SET_ATTEMPTS', payload: 0 });
        return true;
      } else {
        dispatch({ type: 'SET_ATTEMPTS', payload: state.failedAttempts + 1 });
        
        let errorMessage = 'Authentication failed';
        if (result.error === 'user_cancel') {
          errorMessage = 'Authentication cancelled';
        } else if (result.error === 'user_fallback') {
          errorMessage = 'User chose passcode';
        } else if (result.error === 'system_cancel') {
          errorMessage = 'System cancelled';
        } else if (result.error === 'lockout') {
          errorMessage = 'Too many failed attempts. Please try again later.';
        }
        
        throw new Error(errorMessage);
      }
    } catch (error) {
      dispatch({ type: 'SET_ATTEMPTS', payload: state.failedAttempts + 1 });
      
      let errorMessage = error.message || 'Authentication failed';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      throw new Error(errorMessage);
    }
  }, [state.isAvailable, state.isEnrolled, state.failedAttempts, state.settings.maxAttempts]);

  // Enable biometrics
  const enableBiometrics = useCallback(async () => {
    try {
      // First check availability
      const { available } = await checkBiometricAvailability();
      
      if (!available) {
        throw new Error('Biometrics not available on this device');
      }
      
      // Check if user is enrolled
      const enrolled = await checkBiometricEnrollment();
      
      if (!enrolled) {
        throw new Error('No biometrics enrolled. Please set up biometrics in your device settings.');
      }
      
      // Test authentication
      await authenticate('Enable biometric authentication');
      
      // If successful, enable biometrics
      dispatch({
        type: 'SET_SETTINGS',
        payload: { enabled: true },
      });
      
      return true;
    } catch (error) {
      console.error('Error enabling biometrics:', error);
      throw error;
    }
  }, [checkBiometricAvailability, checkBiometricEnrollment, authenticate]);

  // Disable biometrics
  const disableBiometrics = useCallback(() => {
    dispatch({
      type: 'SET_SETTINGS',
      payload: { enabled: false },
    });
    dispatch({ type: 'RESET' });
  }, []);

  // Update settings
  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  // Reset authentication state
  const resetAuth = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  // Get biometric icon
  const getBiometricIcon = useCallback((size = 24) => {
    if (state.supportedTypes.includes(BIOMETRIC_TYPES.FACE_ID)) {
      return <FaceIcon size={size} color={Colors.gray900} />;
    }
    return <Fingerprint size={size} color={Colors.gray900} />;
  }, [state.supportedTypes]);

  // Get biometric type name
  const getBiometricTypeName = useCallback(() => {
    if (state.supportedTypes.length === 0) return null;
    return state.supportedTypes[0];
  }, [state.supportedTypes]);

  // Check if authentication is required
  const isAuthenticationRequired = useCallback((action) => {
    if (!state.settings.enabled) return false;
    
    switch (action) {
      case 'login':
        return state.settings.requireOnLogin;
      case 'payment':
        return state.settings.requireOnPayment;
      case 'sensitive':
        return true;
      default:
        return false;
    }
  }, [state.settings]);

  // Initialize
  useEffect(() => {
    checkBiometricAvailability();
    checkBiometricEnrollment();
  }, [checkBiometricAvailability, checkBiometricEnrollment]);

  const value = {
    ...state,
    checkBiometricAvailability,
    checkBiometricEnrollment,
    authenticate,
    enableBiometrics,
    disableBiometrics,
    updateSettings,
    resetAuth,
    getBiometricIcon,
    getBiometricTypeName,
    isAuthenticationRequired,
  };

  return (
    <BiometricContext.Provider value={value}>
      {children}
    </BiometricContext.Provider>
  );
};

// =============================================================================
// USE BIOMETRIC HOOK
// =============================================================================
export const useBiometric = () => {
  const context = useContext(BiometricContext);
  if (!context) {
    throw new Error('useBiometric must be used within a BiometricProvider');
  }
  return context;
};

// =============================================================================
// BIOMETRIC AUTHENTICATION COMPONENT
// =============================================================================
export const BiometricAuth = ({ 
  onSuccess, 
  onCancel, 
  reason = 'Authenticate to continue',
  style 
}) => {
  const { 
    authenticate, 
    isAuthenticating, 
    error, 
    supportedTypes,
    getBiometricIcon 
  } = useBiometric();

  const handleAuthenticate = async () => {
    try {
      const success = await authenticate(reason);
      if (success) {
        onSuccess?.();
      }
    } catch (error) {
      if (error.message.includes('cancelled')) {
        onCancel?.();
      }
    }
  };

  return (
    <View style={[styles.biometricAuth, style]}>
      <View style={styles.biometricIconContainer}>
        {getBiometricIcon(48)}
      </View>
      
      <Text style={styles.biometricTitle}>
        {supportedTypes.includes(BIOMETRIC_TYPES.FACE_ID) ? 'Face ID' : 'Touch ID'}
      </Text>
      
      <Text style={styles.biometricSubtitle}>{reason}</Text>
      
      {error && (
        <View style={styles.errorContainer}>
          <AlertTriangle size={16} color={Colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      
      <TouchableOpacity
        style={[
          styles.authenticateButton,
          isAuthenticating && styles.authenticateButtonDisabled
        ]}
        onPress={handleAuthenticate}
        disabled={isAuthenticating}
      >
        {isAuthenticating ? (
          <Text style={styles.authenticateButtonText}>Authenticating...</Text>
        ) : (
          <Text style={styles.authenticateButtonText}>Authenticate</Text>
        )}
      </TouchableOpacity>
      
      <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
        <Text style={styles.cancelButtonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
};

// =============================================================================
// BIOMETRIC SETTINGS COMPONENT
// =============================================================================
export const BiometricSettings = ({ style }) => {
  const { 
    isAvailable, 
    isEnrolled, 
    settings, 
    enableBiometrics, 
    disableBiometrics,
    updateSettings,
    getBiometricIcon,
    getBiometricTypeName 
  } = useBiometric();

  const [loading, setLoading] = useState(false);

  const handleToggleBiometrics = async () => {
    setLoading(true);
    
    try {
      if (settings.enabled) {
        disableBiometrics();
      } else {
        await enableBiometrics();
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenSettings = () => {
    if (Platform.OS === 'ios') {
      Linking.openURL('App-Prefs:root=TOUCHID&path=FACEID');
    } else {
      Linking.openSettings();
    }
  };

  if (!isAvailable) {
    return (
      <View style={[styles.settingsContainer, style]}>
        <View style={styles.settingsHeader}>
          <Shield size={24} color={Colors.gray700} />
          <Text style={styles.settingsTitle}>Biometric Authentication</Text>
        </View>
        <Text style={styles.settingsDescription}>
          Biometric authentication is not available on this device.
        </Text>
      </View>
    );
  }

  if (!isEnrolled) {
    return (
      <View style={[styles.settingsContainer, style]}>
        <View style={styles.settingsHeader}>
          <AlertTriangle size={24} color={Colors.warning} />
          <Text style={styles.settingsTitle}>Biometric Setup Required</Text>
        </View>
        <Text style={styles.settingsDescription}>
          Please set up {getBiometricTypeName()} in your device settings first.
        </Text>
        <TouchableOpacity style={styles.setupButton} onPress={handleOpenSettings}>
          <Settings size={20} color={Colors.white} />
          <Text style={styles.setupButtonText}>Open Settings</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.settingsContainer, style]}>
      <View style={styles.settingsHeader}>
        {getBiometricIcon(24)}
        <Text style={styles.settingsTitle}>{getBiometricTypeName()} Authentication</Text>
      </View>
      
      <View style={styles.settingsOptions}>
        <View style={styles.settingOption}>
          <Text style={styles.settingLabel}>Enable Biometrics</Text>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              settings.enabled && styles.toggleButtonEnabled
            ]}
            onPress={handleToggleBiometrics}
            disabled={loading}
          >
            <Text style={[
              styles.toggleButtonText,
              settings.enabled && styles.toggleButtonTextEnabled
            ]}>
              {settings.enabled ? 'Enabled' : 'Disabled'}
            </Text>
          </TouchableOpacity>
        </View>
        
        {settings.enabled && (
          <>
            <View style={styles.settingOption}>
              <Text style={styles.settingLabel}>Require on Login</Text>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  settings.requireOnLogin && styles.toggleButtonEnabled
                ]}
                onPress={() => updateSettings({ requireOnLogin: !settings.requireOnLogin })}
              >
                <Text style={[
                  styles.toggleButtonText,
                  settings.requireOnLogin && styles.toggleButtonTextEnabled
                ]}>
                  {settings.requireOnLogin ? 'Yes' : 'No'}
                </Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.settingOption}>
              <Text style={styles.settingLabel}>Require for Payments</Text>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  settings.requireOnPayment && styles.toggleButtonEnabled
                ]}
                onPress={() => updateSettings({ requireOnPayment: !settings.requireOnPayment })}
              >
                <Text style={[
                  styles.toggleButtonText,
                  settings.requireOnPayment && styles.toggleButtonTextEnabled
                ]}>
                  {settings.requireOnPayment ? 'Yes' : 'No'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
      
      {settings.enabled && (
        <View style={styles.statusContainer}>
          <CheckCircle size={16} color={Colors.success} />
          <Text style={styles.statusText}>
            {getBiometricTypeName()} is enabled and ready to use
          </Text>
        </View>
      )}
    </View>
  );
};

// =============================================================================
// BIOMETRIC AUTHENTICATION HOC
// =============================================================================
export const withBiometricAuth = (Component, options = {}) => {
  return function BiometricProtectedComponent(props) {
    const { 
      authenticate, 
      isAuthenticationRequired, 
      isAuthenticated 
    } = useBiometric();
    
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);

    const handleBiometricAuth = async () => {
      setIsAuthenticating(true);
      setShowBiometricPrompt(false);
      
      try {
        await authenticate(options.reason || 'Authenticate to continue');
      } catch (error) {
        console.error('Biometric authentication failed:', error);
      } finally {
        setIsAuthenticating(false);
      }
    };

    if (isAuthenticationRequired(options.action) && !isAuthenticated) {
      if (!showBiometricPrompt) {
        setShowBiometricPrompt(true);
      }
      
      return (
        <BiometricAuth
          onSuccess={handleBiometricAuth}
          onCancel={() => options.onCancel?.()}
          reason={options.reason}
        />
      );
    }

    if (isAuthenticating) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.info} />
          <Text style={styles.loadingText}>Authenticating...</Text>
        </View>
      );
    }

    return <Component {...props} />;
  };
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  biometricAuth: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: Colors.white,
  },
  biometricIconContainer: {
    marginBottom: 24,
  },
  biometricTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 8,
  },
  biometricSubtitle: {
    fontSize: 16,
    color: Colors.gray700,
    textAlign: 'center',
    marginBottom: 32,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
    marginLeft: 8,
  },
  authenticateButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  authenticateButtonDisabled: {
    backgroundColor: '#ccc',
  },
  authenticateButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    padding: 12,
  },
  cancelButtonText: {
    color: Colors.info,
    fontSize: 16,
  },
  settingsContainer: {
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 12,
    marginVertical: 8,
  },
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginLeft: 12,
  },
  settingsDescription: {
    fontSize: 14,
    color: Colors.gray700,
    lineHeight: 20,
    marginBottom: 20,
  },
  settingsOptions: {
    gap: 16,
  },
  settingOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingLabel: {
    fontSize: 16,
    color: Colors.gray900,
  },
  toggleButton: {
    backgroundColor: Colors.gray200,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  toggleButtonEnabled: {
    backgroundColor: Colors.info,
  },
  toggleButtonText: {
    fontSize: 14,
    color: Colors.gray700,
    fontWeight: '500',
  },
  toggleButtonTextEnabled: {
    color: Colors.white,
  },
  setupButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.info,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  setupButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  statusText: {
    fontSize: 14,
    color: Colors.success,
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.gray700,
  },
});

export default BiometricProvider;
