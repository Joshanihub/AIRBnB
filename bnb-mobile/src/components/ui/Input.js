/**
 * Mira Mobile Input Component
 * Fixed for dark theme compatibility
 */

import React from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

// Dark theme colors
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

const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24 };
const typography = {
  fontFamily: { sans: 'System' },
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' }
};

const Input = ({
  // Input props
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  autoCorrect = true,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  editable = true,
  
  // Variants
  variant = 'default',
  size = 'md',
  
  // States
  error = false,
  success = false,
  disabled = false,
  
  // Labels and hints
  label,
  placeholderTextColor,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'none',
  
  // Style props
  leftIcon,
  rightIcon,
  showPasswordToggle = false,
  onRightIconPress,
  helperText,
  errorText,
  helperTextStyle,
  errorTextStyle,
  labelStyle,
  containerStyle,
  inputStyle,
  testID,
  ...props
}) => {
  const [isFocused, setIsFocused] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  // Handler functions
  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);
  const togglePassword = () => setShowPassword(!showPassword);

  // Generate accessibility label
  const getAccessibilityLabel = () => {
    if (accessibilityLabel) return accessibilityLabel;
    if (secureTextEntry) return 'Password field';
    if (placeholder) return placeholder;
    return 'Text input field';
  };

  const containerInputStyle = [
    styles.container,
    containerStyle,
  ];

  const labelTextStyle = [
    styles.label,
    {
      color: COLORS.silver,
      fontSize: typography.fontSize.sm,
      fontFamily: typography.fontFamily.sans,
    },
    labelStyle,
  ];

  const inputContainerStyle = [
    styles.inputContainer,
    error && { borderColor: COLORS.error, borderWidth: 1 },
    success && { borderColor: COLORS.success, borderWidth: 1 },
    isFocused && { borderColor: COLORS.accent, borderWidth: 1 },
    disabled && { opacity: 0.5 },
  ];

  const textInputStyle = [
    styles.input,
    {
      fontSize: typography.fontSize[size] || typography.fontSize.base,
      color: COLORS.cream,
      fontFamily: typography.fontFamily.sans,
    },
    inputStyle,
  ];

  const helperTextStyleCombined = [
    styles.helperText,
    {
      color: COLORS.silver,
      fontSize: typography.fontSize.xs,
      fontFamily: typography.fontFamily.sans,
    },
    helperTextStyle,
  ];

  const errorTextStyleCombined = [
    styles.errorText,
    {
      color: COLORS.error,
      fontSize: typography.fontSize.xs,
      fontFamily: typography.fontFamily.sans,
    },
    errorTextStyle,
  ];

  // Render right icon
  const renderRightIcon = () => {
    if (showPasswordToggle && secureTextEntry) {
      return (
        <TouchableOpacity
          onPress={togglePassword}
          style={styles.iconButton}
          accessible={true}
          accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          accessibilityRole="button"
        >
          <Text style={styles.passwordToggle}>
            {showPassword ? '👁️' : '👁️‍🗨️'}
          </Text>
        </TouchableOpacity>
      );
    }

    if (rightIcon) {
      const IconComponent = onRightIconPress ? TouchableOpacity : View;
      return (
        <IconComponent
          onPress={onRightIconPress}
          style={styles.iconButton}
          accessible={true}
          accessibilityLabel="Input action"
          accessibilityRole={onRightIconPress ? 'button' : 'none'}
        >
          {rightIcon}
        </IconComponent>
      );
    }

    return null;
  };

  return (
    <View style={containerInputStyle}>
      {label && (
        <Text style={labelTextStyle} selectable={false}>
          {label}
        </Text>
      )}

      <View style={inputContainerStyle}>
        {leftIcon && (
          <View style={styles.leftIconContainer}>
            {leftIcon}
          </View>
        )}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor || COLORS.silver}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          multiline={multiline}
          numberOfLines={numberOfLines}
          maxLength={maxLength}
          editable={editable && !disabled}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={textInputStyle}
          accessibilityLabel={accessibilityLabel || label || placeholder}
          accessibilityHint={accessibilityHint}
          accessibilityRole={accessibilityRole}
          accessibilityState={{ disabled: disabled || !editable }}
          testID={testID}
          {...props}
        />

        {renderRightIcon()}
      </View>

      {error && errorText && (
        <Text style={errorTextStyleCombined} selectable={false}>
          {errorText}
        </Text>
      )}

      {!error && helperText && (
        <Text style={helperTextStyleCombined} selectable={false}>
          {helperText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    minHeight: 52,
  },
  input: {
    flex: 1,
    textAlignVertical: 'center',
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    color: COLORS.cream,
  },
  label: {
    marginBottom: spacing[2],
    fontWeight: typography.fontWeight.medium,
  },
  leftIconContainer: {
    paddingLeft: spacing[4],
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconButton: {
    padding: spacing[3],
    justifyContent: 'center',
    alignItems: 'center',
  },
  passwordToggle: {
    fontSize: typography.fontSize.lg,
  },
  helperText: {
    marginTop: spacing[2],
  },
  errorText: {
    marginTop: spacing[2],
  },
});

export default Input;
