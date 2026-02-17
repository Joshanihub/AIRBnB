import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import { User, Lock, Mail, Phone } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';

// Separate AuthModal component to avoid creation during render
const AuthModal = ({ 
  visible, 
  onClose, 
  onLogin, 
  onRegister, 
  feature = "this feature" 
}) => (
  <Modal
    visible={visible}
    animationType="slide"
    presentationStyle="pageSheet"
    onRequestClose={onClose}
  >
    <View style={styles.modalContainer}>
      <View style={styles.modalContent}>
        <View style={styles.iconContainer}>
          <Lock size={48} color={COLORS.accent} />
        </View>
        
        <Text style={styles.modalTitle}>Sign In Required</Text>
        <Text style={styles.modalDescription}>
          To access {feature}, you need to sign in or create an account. It&apos;s quick and easy!
        </Text>

        <View style={styles.benefitsContainer}>
          <View style={styles.benefitItem}>
            <User size={16} color={COLORS.silver} />
            <Text style={styles.benefitText}>Save your preferences</Text>
          </View>
          <View style={styles.benefitItem}>
            <Lock size={16} color={COLORS.silver} />
            <Text style={styles.benefitText}>Secure bookings</Text>
          </View>
          <View style={styles.benefitItem}>
            <Mail size={16} color={COLORS.silver} />
            <Text style={styles.benefitText}>Get updates</Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.loginButton} onPress={onLogin}>
            <Text style={styles.loginButtonText}>Sign In</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.registerButton} onPress={onRegister}>
            <Text style={styles.registerButtonText}>Create Account</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
          <Text style={styles.cancelButtonText}>Maybe Later</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

const AuthGuard = ({ 
  children, 
  navigation, 
  feature = "this feature",
  showModal = false,
  onClose 
}) => {
  const { user, token } = useAuth();
  const [authModalVisible, setAuthModalVisible] = React.useState(showModal);

  const handleAuthRequired = () => {
    if (user && token) {
      return true; // User is authenticated, allow action
    } else {
      setAuthModalVisible(true);
      return false; // User not authenticated, show auth modal
    }
  };

  const handleLogin = () => {
    setAuthModalVisible(false);
    navigation.navigate('Login');
  };

  const handleRegister = () => {
    setAuthModalVisible(false);
    navigation.navigate('Register');
  };

  const handleModalClose = () => {
    setAuthModalVisible(false);
    onClose?.();
  };

  // If children is a function, pass the handleAuthRequired function
  if (typeof children === 'function') {
    return (
      <>
        {children(handleAuthRequired)}
        <AuthModal
          visible={authModalVisible}
          onClose={handleModalClose}
          onLogin={handleLogin}
          onRegister={handleRegister}
          feature={feature}
        />
      </>
    );
  }

  // If children is a component, wrap it with auth check
  return (
    <>
      <TouchableOpacity 
        onPress={() => {
          if (!handleAuthRequired()) {
            // Auth modal will be shown automatically
          }
        }}
      >
        {children}
      </TouchableOpacity>
      <AuthModal
        visible={authModalVisible}
        onClose={handleModalClose}
        onLogin={handleLogin}
        onRegister={handleRegister}
        feature={feature}
      />
    </>
  );
};

// Hook version for easier use in components
export const useAuthGuard = (navigation) => {
  const { user, token } = useAuth();

  const requireAuth = (feature = "this feature", callback) => {
    if (user && token) {
      callback?.();
    } else {
      Alert.alert(
        'Sign In Required',
        `To ${feature}, you need to sign in or create an account.`,
        [
          {
            text: 'Maybe Later',
            style: 'cancel',
          },
          {
            text: 'Sign In',
            onPress: () => navigation.navigate('Login'),
          },
          {
            text: 'Create Account',
            onPress: () => navigation.navigate('Register'),
          },
        ]
      );
    }
  };

  return { requireAuth };
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.dark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.glass,
    borderRadius: 24,
    padding: 32,
    margin: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    maxWidth: 400,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.cream,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 16,
    color: COLORS.silver,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  benefitsContainer: {
    width: '100%',
    marginBottom: 32,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  benefitText: {
    color: COLORS.silver,
    fontSize: 14,
    marginLeft: 12,
  },
  buttonContainer: {
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  loginButton: {
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  loginButtonText: {
    color: COLORS.cream,
    fontSize: 16,
    fontWeight: 'bold',
  },
  registerButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  registerButtonText: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 12,
  },
  cancelButtonText: {
    color: COLORS.silver,
    fontSize: 14,
  },
});

export { AuthGuard };
