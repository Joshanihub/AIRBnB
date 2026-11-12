/**
 * Decentralized Identity Management - World-class Web3 identity system
 * Secure, self-sovereign, and privacy-preserving digital identity management
 */

import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import {
  User,
  Shield,
  Fingerprint,
  Key,
  Lock,
  Unlock,
  CheckCircle,
  AlertCircle,
  Globe,
  Smartphone,
  Database,
  FileText,
  Settings,
  RefreshCw,
  Eye,
  EyeOff,
  Copy,
  Download,
  Upload,
  Zap,
  Clock,
  Award,
  Star,
} from 'lucide-react-native';

// =============================================================================
// DECENTRALIZED IDENTITY CONTEXT
// =============================================================================
const DecentralizedIdentityContext = createContext();

// =============================================================================
// DECENTRALIZED IDENTITY TYPES
// =============================================================================
export const IDENTITY_TYPES = {
  DID: 'did',
  VERIFIABLE_CREDENTIAL: 'verifiable_credential',
  DECENTRALIZED_IDENTIFIER: 'decentralized_identifier',
  SELF_SOVEREIGN_IDENTITY: 'self_sovereign_identity',
};

export const CREDENTIAL_TYPES = {
  IDENTITY: 'identity',
  EDUCATION: 'education',
  EMPLOYMENT: 'employment',
  MEMBERSHIP: 'membership',
  CERTIFICATION: 'certification',
  ACHIEVEMENT: 'achievement',
  REPUTATION: 'reputation',
};

export const VERIFICATION_METHODS = {
  BIOMETRIC: 'biometric',
  PRIVATE_KEY: 'private_key',
  HARDWARE_WALLET: 'hardware_wallet',
  SOCIAL_RECOVERY: 'social_recovery',
  MULTI_SIGNATURE: 'multi_signature',
};

export const IDENTITY_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  REVOKED: 'revoked',
  PENDING: 'pending',
};

// =============================================================================
// DECENTRALIZED IDENTITY REDUCER
// =============================================================================
const decentralizedIdentityReducer = (state, action) => {
  switch (action.type) {
    case 'SET_IDENTITY':
      return {
        ...state,
        identity: action.payload,
      };
    
    case 'SET_CREDENTIALS':
      return {
        ...state,
        credentials: action.payload,
      };
    
    case 'ADD_CREDENTIAL':
      return {
        ...state,
        credentials: [action.payload, ...state.credentials],
      };
    
    case 'SET_VERIFICATION_METHODS':
      return {
        ...state,
        verificationMethods: action.payload,
      };
    
    case 'SET_RECOVERY_KEYS':
      return {
        ...state,
        recoveryKeys: action.payload,
      };
    
    case 'SET_PROCESSING':
      return {
        ...state,
        isProcessing: action.payload,
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
      };
    
    case 'SET_SETTINGS':
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      };
    
    case 'SET_REPUTATION':
      return {
        ...state,
        reputation: action.payload,
      };
    
    case 'SET_PRIVACY_LEVEL':
      return {
        ...state,
        privacyLevel: action.payload,
      };
    
    default:
      return state;
  }
};

// =============================================================================
// DECENTRALIZED IDENTITY PROVIDER
// =============================================================================
export const DecentralizedIdentityProvider = ({ children }) => {
  const [state, dispatch] = useReducer(decentralizedIdentityReducer, {
    identity: null,
    credentials: [],
    verificationMethods: [],
    recoveryKeys: [],
    isProcessing: false,
    error: null,
    settings: {
      enableBiometric: true,
      enableHardwareWallet: true,
      enableSocialRecovery: true,
      autoBackup: true,
      privacyLevel: 'high',
      encryptionLevel: 'military',
    },
    reputation: {
      score: 0,
      level: 'bronze',
      achievements: [],
      verifications: 0,
    },
    privacyLevel: 'high',
  });

  // Initialize decentralized identity
  const initializeIdentity = useCallback(async () => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Generate or load DID
      const identity = await generateOrLoadDID();
      dispatch({ type: 'SET_IDENTITY', payload: identity });

      // Setup verification methods
      const verificationMethods = await setupVerificationMethods();
      dispatch({ type: 'SET_VERIFICATION_METHODS', payload: verificationMethods });

      // Load credentials
      const credentials = await loadCredentials(identity.did);
      dispatch({ type: 'SET_CREDENTIALS', payload: credentials });

      // Setup recovery keys
      const recoveryKeys = await setupRecoveryKeys(identity);
      dispatch({ type: 'SET_RECOVERY_KEYS', payload: recoveryKeys });

      // Calculate reputation
      const reputation = await calculateReputation(identity.did);
      dispatch({ type: 'SET_REPUTATION', payload: reputation });

      console.log('Decentralized identity initialized');
    } catch (error) {
      console.error('Error initializing identity:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Create verifiable credential
  const createCredential = useCallback(async (credentialData) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Validate credential data
      const validatedData = await validateCredentialData(credentialData);
      
      // Create credential
      const credential = await issueCredential(validatedData);
      
      // Sign credential
      const signedCredential = await signCredential(credential);
      
      // Store credential
      await storeCredential(signedCredential);
      
      // Add to credentials list
      dispatch({ type: 'ADD_CREDENTIAL', payload: signedCredential });

      return signedCredential;
    } catch (error) {
      console.error('Error creating credential:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.identity]);

  // Verify credential
  const verifyCredential = useCallback(async (credential) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Verify credential signature
      const signatureValid = await verifyCredentialSignature(credential);
      
      // Verify credential issuer
      const issuerValid = await verifyCredentialIssuer(credential);
      
      // Verify credential revocation
      const notRevoked = await checkCredentialRevocation(credential);
      
      // Verify credential expiration
      const notExpired = await checkCredentialExpiration(credential);
      
      const verificationResult = {
        valid: signatureValid && issuerValid && notRevoked && notExpired,
        signatureValid,
        issuerValid,
        notRevoked,
        notExpired,
        timestamp: Date.now(),
      };

      return verificationResult;
    } catch (error) {
      console.error('Error verifying credential:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return { valid: false, error: error.message };
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Share credential
  const shareCredential = useCallback(async (credentialId, recipientDid, permissions = {}) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Find credential
      const credential = state.credentials.find(c => c.id === credentialId);
      if (!credential) {
        throw new Error('Credential not found');
      }

      // Create presentation
      const presentation = await createPresentation(credential, permissions);
      
      // Sign presentation
      const signedPresentation = await signPresentation(presentation);
      
      // Share with recipient
      const shareResult = await shareWithRecipient(signedPresentation, recipientDid);
      
      // Log sharing activity
      await logSharingActivity(credentialId, recipientDid, permissions);

      return shareResult;
    } catch (error) {
      console.error('Error sharing credential:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, [state.credentials]);

  // Recover identity
  const recoverIdentity = useCallback(async (recoveryMethod, recoveryData) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Verify recovery method
      const methodValid = await verifyRecoveryMethod(recoveryMethod, recoveryData);
      
      if (!methodValid) {
        throw new Error('Invalid recovery method');
      }

      // Recover identity keys
      const recoveredKeys = await recoverIdentityKeys(recoveryMethod, recoveryData);
      
      // Update identity
      const updatedIdentity = await updateIdentityKeys(recoveredKeys);
      dispatch({ type: 'SET_IDENTITY', payload: updatedIdentity });

      // Re-initialize verification methods
      const verificationMethods = await setupVerificationMethods();
      dispatch({ type: 'SET_VERIFICATION_METHODS', payload: verificationMethods });

      return updatedIdentity;
    } catch (error) {
      console.error('Error recovering identity:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Update privacy settings
  const updatePrivacySettings = useCallback(async (privacyLevel, settings = {}) => {
    try {
      dispatch({ type: 'SET_PROCESSING', payload: true });

      // Update privacy level
      dispatch({ type: 'SET_PRIVACY_LEVEL', payload: privacyLevel });
      
      // Apply privacy settings
      await applyPrivacySettings(privacyLevel, settings);
      
      // Update settings
      dispatch({ type: 'SET_SETTINGS', payload: settings });

      // Re-encrypt sensitive data if needed
      if (privacyLevel === 'maximum') {
        await reencryptSensitiveData();
      }

      return true;
    } catch (error) {
      console.error('Error updating privacy settings:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
      return false;
    } finally {
      dispatch({ type: 'SET_PROCESSING', payload: false });
    }
  }, []);

  // Helper functions
  const generateOrLoadDID = async () => {
    // Simulate DID generation/loading
    return {
      did: 'did:ethr:0x1234567890123456789012345678901234567890',
      publicKey: '0xabcdef...',
      privateKey: '0x123456...',
      controller: 'did:ethr:0x1234567890123456789012345678901234567890',
      created: Date.now(),
      updated: Date.now(),
      versionId: '1.0',
    };
  };

  const setupVerificationMethods = async () => {
    const methods = [];
    
    if (state.settings.enableBiometric) {
      methods.push({
        type: VERIFICATION_METHODS.BIOMETRIC,
        enabled: true,
        confidence: 0.95,
        lastUsed: Date.now() - 86400000,
      });
    }
    
    if (state.settings.enableHardwareWallet) {
      methods.push({
        type: VERIFICATION_METHODS.HARDWARE_WALLET,
        enabled: true,
        deviceType: 'Ledger',
        lastUsed: Date.now() - 172800000,
      });
    }
    
    if (state.settings.enableSocialRecovery) {
      methods.push({
        type: VERIFICATION_METHODS.SOCIAL_RECOVERY,
        enabled: true,
        guardians: 3,
        threshold: 2,
        lastUsed: null,
      });
    }
    
    return methods;
  };

  const loadCredentials = async (did) => {
    // Simulate loading credentials
    return [
      {
        id: 'cred_1',
        type: CREDENTIAL_TYPES.IDENTITY,
        issuer: 'did:ethr:0xabcdef...',
        subject: did,
        issued: Date.now() - 31536000000,
        expires: Date.now() + 31536000000,
        claims: {
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+1234567890',
          dateOfBirth: '1990-01-01',
        },
        signature: '0xsignature...',
        verification: {
          valid: true,
          verified: Date.now(),
        },
      },
      {
        id: 'cred_2',
        type: CREDENTIAL_TYPES.MEMBERSHIP,
        issuer: 'did:ethr:0xplatform...',
        subject: did,
        issued: Date.now() - 2592000000,
        expires: Date.now() + 31536000000,
        claims: {
          membershipType: 'premium',
          memberSince: '2022-01-01',
          benefits: ['priority_support', 'exclusive_access'],
        },
        signature: '0xsignature...',
        verification: {
          valid: true,
          verified: Date.now(),
        },
      },
    ];
  };

  const setupRecoveryKeys = async (identity) => {
    // Simulate recovery key setup
    return [
      {
        id: 'recovery_1',
        type: 'social',
        guardians: [
          { address: '0xguardian1...', weight: 1 },
          { address: '0xguardian2...', weight: 1 },
          { address: '0xguardian3...', weight: 1 },
        ],
        threshold: 2,
        created: Date.now(),
      },
      {
        id: 'recovery_2',
        type: 'backup',
        phrase: 'abandon ability able about above absent absorb abstract absurd abuse access accident',
        encrypted: true,
        created: Date.now(),
      },
    ];
  };

  const calculateReputation = async (did) => {
    // Simulate reputation calculation
    return {
      score: 850,
      level: 'gold',
      achievements: [
        { id: 'early_adopter', name: 'Early Adopter', earned: Date.now() - 31536000000 },
        { id: 'verified_user', name: 'Verified User', earned: Date.now() - 2592000000 },
        { id: 'trusted_member', name: 'Trusted Member', earned: Date.now() - 86400000 },
      ],
      verifications: 12,
      lastUpdated: Date.now(),
    };
  };

  const validateCredentialData = async (credentialData) => {
    const required = ['type', 'issuer', 'subject', 'claims'];
    const missing = required.filter(field => !credentialData[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
    
    return credentialData;
  };

  const issueCredential = async (credentialData) => {
    // Simulate credential issuance
    return {
      id: `cred_${Date.now()}`,
      type: credentialData.type,
      issuer: credentialData.issuer,
      subject: credentialData.subject,
      issued: Date.now(),
      expires: Date.now() + (credentialData.validFor || 31536000000),
      claims: credentialData.claims,
      context: ['https://www.w3.org/2018/credentials/v1'],
      type: ['VerifiableCredential', credentialData.type],
    };
  };

  const signCredential = async (credential) => {
    // Simulate credential signing
    return {
      ...credential,
      proof: {
        type: 'EcdsaSecp256k1Signature2019',
        created: Date.now(),
        proofPurpose: 'assertionMethod',
        verificationMethod: `${state.identity.did}#keys-1`,
        jws: 'eyJhbGciOiJFUzI1NkstUiIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19...',
      },
    };
  };

  const storeCredential = async (credential) => {
    // Simulate credential storage
    console.log('Storing credential:', credential.id);
  };

  const verifyCredentialSignature = async (credential) => {
    // Simulate signature verification
    return true;
  };

  const verifyCredentialIssuer = async (credential) => {
    // Simulate issuer verification
    return true;
  };

  const checkCredentialRevocation = async (credential) => {
    // Simulate revocation check
    return true;
  };

  const checkCredentialExpiration = async (credential) => {
    return credential.expires > Date.now();
  };

  const createPresentation = async (credential, permissions) => {
    // Simulate presentation creation
    return {
      id: `pres_${Date.now()}`,
      type: ['VerifiablePresentation'],
      holder: state.identity.did,
      verifiableCredential: [credential],
      created: Date.now(),
      permissions,
    };
  };

  const signPresentation = async (presentation) => {
    // Simulate presentation signing
    return {
      ...presentation,
      proof: {
        type: 'EcdsaSecp256k1Signature2019',
        created: Date.now(),
        proofPurpose: 'authentication',
        verificationMethod: `${state.identity.did}#keys-1`,
        jws: 'eyJhbGciOiJFUzI1NkstUiIsImI2NCI6ZmFsc2UsImNyaXQiOlsiYjY0Il19...',
      },
    };
  };

  const shareWithRecipient = async (presentation, recipientDid) => {
    // Simulate sharing
    return {
      shared: true,
      recipient: recipientDid,
      timestamp: Date.now(),
      presentationId: presentation.id,
    };
  };

  const logSharingActivity = async (credentialId, recipientDid, permissions) => {
    // Simulate activity logging
    console.log('Logged sharing activity:', { credentialId, recipientDid, permissions });
  };

  const verifyRecoveryMethod = async (method, data) => {
    // Simulate recovery method verification
    return true;
  };

  const recoverIdentityKeys = async (method, data) => {
    // Simulate key recovery
    return {
      publicKey: '0xrecovered_public...',
      privateKey: '0xrecovered_private...',
    };
  };

  const updateIdentityKeys = async (keys) => {
    // Simulate identity update
    return {
      ...state.identity,
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
      updated: Date.now(),
      versionId: '2.0',
    };
  };

  const applyPrivacySettings = async (level, settings) => {
    // Simulate privacy settings application
    console.log('Applied privacy settings:', { level, settings });
  };

  const reencryptSensitiveData = async () => {
    // Simulate data re-encryption
    console.log('Re-encrypted sensitive data');
  };

  // Update settings
  const updateSettings = useCallback((settings) => {
    dispatch({ type: 'SET_SETTINGS', payload: settings });
  }, []);

  // Initialize
  useEffect(() => {
    initializeIdentity();
  }, [initializeIdentity]);

  const value = {
    ...state,
    initializeIdentity,
    createCredential,
    verifyCredential,
    shareCredential,
    recoverIdentity,
    updatePrivacySettings,
    updateSettings,
  };

  return (
    <DecentralizedIdentityContext.Provider value={value}>
      {children}
    </DecentralizedIdentityContext.Provider>
  );
};

// =============================================================================
// USE DECENTRALIZED IDENTITY HOOK
// =============================================================================
export const useDecentralizedIdentity = () => {
  const context = useContext(DecentralizedIdentityContext);
  if (!context) {
    throw new Error('useDecentralizedIdentity must be used within a DecentralizedIdentityProvider');
  }
  return context;
};

// =============================================================================
// DECENTRALIZED IDENTITY DASHBOARD COMPONENT
// =============================================================================
export const DecentralizedIdentityDashboard = ({ style }) => {
  const { 
    identity, 
    credentials, 
    verificationMethods, 
    reputation, 
    privacyLevel,
    isProcessing,
    createCredential,
    verifyCredential,
  } = useDecentralizedIdentity();

  const [showPrivateKey, setShowPrivateKey] = useState(false);

  const handleCreateCredential = async () => {
    try {
      const credential = await createCredential({
        type: CREDENTIAL_TYPES.ACHIEVEMENT,
        issuer: 'did:ethr:0xplatform...',
        subject: identity.did,
        claims: {
          achievement: 'Superhost',
          level: 'gold',
          earned: Date.now(),
        },
        validFor: 31536000000, // 1 year
      });
      
      Alert.alert('Success', 'Credential created successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to create credential');
    }
  };

  const handleVerifyCredential = async (credential) => {
    try {
      const verification = await verifyCredential(credential);
      
      if (verification.valid) {
        Alert.alert('Valid', 'Credential is valid and authentic');
      } else {
        Alert.alert('Invalid', 'Credential verification failed');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify credential');
    }
  };

  return (
    <ScrollView style={[styles.dashboardContainer, style]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Decentralized Identity</Text>
        <View style={styles.identityBadge}>
          <Shield size={20} color={Colors.info} />
          <Text style={styles.identityStatus}>{identity ? 'Active' : 'Inactive'}</Text>
        </View>
      </View>
      
      {identity && (
        <View style={styles.identitySection}>
          <Text style={styles.sectionTitle}>Your Digital Identity</Text>
          <View style={styles.didContainer}>
            <Text style={styles.didLabel}>Decentralized Identifier (DID)</Text>
            <View style={styles.didRow}>
              <Text style={styles.didValue} numberOfLines={1}>
                {identity.did}
              </Text>
              <TouchableOpacity
                style={styles.copyButton}
                onPress={() => console.log('Copy DID')}
              >
                <Copy size={16} color={Colors.info} />
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.keysContainer}>
            <View style={styles.keyRow}>
              <Text style={styles.keyLabel}>Public Key</Text>
              <Text style={styles.keyValue} numberOfLines={1}>
                {identity.publicKey?.slice(0, 20)}...
              </Text>
            </View>
            <View style={styles.keyRow}>
              <Text style={styles.keyLabel}>Private Key</Text>
              <View style={styles.privateKeyRow}>
                <Text style={styles.keyValue} numberOfLines={1}>
                  {showPrivateKey ? identity.privateKey : '••••••••••••••••••••'}
                </Text>
                <TouchableOpacity
                  style={styles.toggleButton}
                  onPress={() => setShowPrivateKey(!showPrivateKey)}
                >
                  {showPrivateKey ? (
                    <EyeOff size={16} color={Colors.gray700} />
                  ) : (
                    <Eye size={16} color={Colors.gray700} />
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}
      
      <View style={styles.reputationSection}>
        <Text style={styles.sectionTitle}>Reputation Score</Text>
        <View style={styles.reputationHeader}>
          <Text style={styles.reputationScore}>{reputation.score}</Text>
          <View style={styles.reputationBadge}>
            <Text style={styles.reputationLevel}>{reputation.level}</Text>
          </View>
        </View>
        <View style={styles.achievementsContainer}>
          <Text style={styles.achievementsTitle}>Achievements</Text>
          {reputation.achievements.map((achievement, index) => (
            <View key={index} style={styles.achievementItem}>
              <Award size={16} color={Colors.rating} />
              <Text style={styles.achievementName}>{achievement.name}</Text>
            </View>
          ))}
        </View>
      </View>
      
      <View style={styles.credentialsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Verifiable Credentials</Text>
          <TouchableOpacity style={styles.addButton} onPress={handleCreateCredential}>
            <Text style={styles.addButtonText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        
        {credentials.map((credential, index) => (
          <View key={index} style={styles.credentialCard}>
            <View style={styles.credentialHeader}>
              <Text style={styles.credentialType}>{credential.type}</Text>
              <TouchableOpacity
                style={styles.verifyButton}
                onPress={() => handleVerifyCredential(credential)}
              >
                <CheckCircle size={16} color={Colors.success} />
              </TouchableOpacity>
            </View>
            <Text style={styles.credentialIssuer}>
              Issuer: {credential.issuer?.slice(0, 20)}...
            </Text>
            <Text style={styles.credentialDate}>
              Issued: {new Date(credential.issued).toLocaleDateString()}
            </Text>
            <View style={styles.credentialClaims}>
              {Object.entries(credential.claims).map(([key, value]) => (
                <Text key={key} style={styles.claimText}>
                  {key}: {value}
                </Text>
              ))}
            </View>
          </View>
        ))}
      </View>
      
      <View style={styles.verificationSection}>
        <Text style={styles.sectionTitle}>Verification Methods</Text>
        {verificationMethods.map((method, index) => (
          <View key={index} style={styles.verificationMethodCard}>
            <View style={styles.verificationMethodHeader}>
              <Text style={styles.verificationMethodType}>{method.type}</Text>
              <Text style={[
                styles.verificationMethodStatus,
                method.enabled ? styles.enabled : styles.disabled
              ]}>
                {method.enabled ? 'Enabled' : 'Disabled'}
              </Text>
            </View>
            {method.confidence && (
              <Text style={styles.confidenceText}>
                Confidence: {Math.round(method.confidence * 100)}%
              </Text>
            )}
            {method.lastUsed && (
              <Text style={styles.lastUsedText}>
                Last used: {new Date(method.lastUsed).toLocaleDateString()}
              </Text>
            )}
          </View>
        ))}
      </View>
      
      <View style={styles.privacySection}>
        <Text style={styles.sectionTitle}>Privacy Settings</Text>
        <View style={styles.privacyCard}>
          <View style={styles.privacyHeader}>
            <Text style={styles.privacyLevel}>Current Level: {privacyLevel}</Text>
            <Lock size={20} color={Colors.info} />
          </View>
          <Text style={styles.privacyDescription}>
            Your identity is protected with {privacyLevel} privacy settings
          </Text>
        </View>
      </View>
      
      {isProcessing && (
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color={Colors.info} />
          <Text style={styles.processingText}>Processing...</Text>
        </View>
      )}
    </ScrollView>
  );
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  dashboardContainer: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray100,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.gray900,
  },
  identityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  identityStatus: {
    fontSize: 14,
    color: Colors.success,
    fontWeight: '500',
  },
  identitySection: {
    padding: 20,
    backgroundColor: Colors.gray50,
    margin: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.gray900,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  didContainer: {
    marginBottom: 16,
  },
  didLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray700,
    marginBottom: 8,
  },
  didRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  didValue: {
    flex: 1,
    fontSize: 12,
    color: Colors.gray900,
    fontFamily: 'monospace',
    backgroundColor: Colors.gray100,
    padding: 8,
    borderRadius: 6,
  },
  copyButton: {
    padding: 8,
  },
  keysContainer: {
    gap: 12,
  },
  keyRow: {
    gap: 8,
  },
  keyLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.gray700,
  },
  keyValue: {
    flex: 1,
    fontSize: 12,
    color: Colors.gray900,
    fontFamily: 'monospace',
    backgroundColor: Colors.gray100,
    padding: 8,
    borderRadius: 6,
  },
  privateKeyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleButton: {
    padding: 8,
  },
  reputationSection: {
    padding: 20,
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  reputationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  reputationScore: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.info,
  },
  reputationBadge: {
    backgroundColor: Colors.rating,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  reputationLevel: {
    color: Colors.gray900,
    fontSize: 14,
    fontWeight: '600',
  },
  achievementsContainer: {
    gap: 8,
  },
  achievementsTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.gray900,
    marginBottom: 8,
  },
  achievementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  achievementName: {
    fontSize: 14,
    color: Colors.gray700,
  },
  credentialsSection: {
    padding: 16,
  },
  addButton: {
    backgroundColor: Colors.info,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addButtonText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '500',
  },
  credentialCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  credentialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  credentialType: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
  },
  verifyButton: {
    padding: 4,
  },
  credentialIssuer: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 4,
  },
  credentialDate: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 8,
  },
  credentialClaims: {
    gap: 4,
  },
  claimText: {
    fontSize: 12,
    color: Colors.gray900,
  },
  verificationSection: {
    padding: 16,
  },
  verificationMethodCard: {
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  verificationMethodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  verificationMethodType: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray900,
  },
  verificationMethodStatus: {
    fontSize: 12,
    fontWeight: '500',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  enabled: {
    backgroundColor: Colors.success,
    color: Colors.white,
  },
  disabled: {
    backgroundColor: Colors.error,
    color: Colors.white,
  },
  confidenceText: {
    fontSize: 12,
    color: Colors.gray700,
    marginBottom: 4,
  },
  lastUsedText: {
    fontSize: 12,
    color: Colors.gray700,
  },
  privacySection: {
    padding: 16,
  },
  privacyCard: {
    backgroundColor: Colors.gray50,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.gray200,
  },
  privacyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  privacyLevel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.gray900,
  },
  privacyDescription: {
    fontSize: 14,
    color: Colors.gray700,
  },
  processingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  processingText: {
    marginLeft: 12,
    fontSize: 16,
    color: Colors.gray700,
  },
});

export default DecentralizedIdentityProvider;
