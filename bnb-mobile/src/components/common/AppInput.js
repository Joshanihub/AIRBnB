import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';
import { COLORS } from '../../theme/colors';

export const AppInput = ({ 
  label, 
  error, 
  icon: Icon, 
  multiline, 
  style, 
  secureTextEntry,
  ...props 
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = secureTextEntry;
  const isActuallySecure = isPassword && !showPassword;

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>{label}</Text>
      )}
      <View style={[
        styles.inputWrapper, 
        error ? styles.errorBorder : null,
        multiline ? styles.textAreaWrapper : null
      ]}>
        {Icon && (
          <View style={styles.iconContainer}>
            <Icon color={COLORS.accent} size={20} opacity={0.5} />
          </View>
        )}
        <TextInput
          style={[
            styles.input,
            Icon ? styles.inputWithIcon : null,
            isPassword ? styles.inputWithPassword : null,
            multiline ? styles.textArea : null,
            style
          ]}
          placeholderTextColor={COLORS.silver + '30'}
          selectionColor={COLORS.accent}
          multiline={multiline}
          secureTextEntry={isActuallySecure}
          autoCapitalize="none"
          autoCorrect={false}
          {...props}
        />
        {isPassword && (
          <TouchableOpacity 
            style={styles.eyeBtn}
            onPress={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff color={COLORS.silver} size={20} opacity={0.5} />
            ) : (
              <Eye color={COLORS.silver} size={20} opacity={0.5} />
            )}
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <View style={styles.errorContainer}>
          <View style={styles.errorDot} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    color: COLORS.silver,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 8,
    opacity: 0.4,
    marginLeft: 4,
  },
  inputWrapper: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconContainer: {
    paddingLeft: 18,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    padding: 18,
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '500',
  },
  inputWithIcon: {
    paddingLeft: 12,
  },
  inputWithPassword: {
    paddingRight: 50,
  },
  eyeBtn: {
    position: 'absolute',
    right: 18,
    height: '100%',
    justifyContent: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginLeft: 4,
    gap: 6,
  },
  errorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#f87171',
  },
  errorText: {
    color: '#f87171',
    fontSize: 11,
    fontWeight: 'bold',
  },
});
