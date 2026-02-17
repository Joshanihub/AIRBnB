/**
 * Mira Mobile Input Component
 * Modern, accessible, and consistent input implementation
 * with multiple variants, sizes, and states
 */

import React from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
  TextStyle,
} from 'react-native';

// Hardcoded theme values to prevent import errors
const colors = {
  primary: { 500: '#F97316', 600: '#EA580C' },
  secondary: { 500: '#14B8A6' },
  neutral: { 0: '#FFFFFF', 100: '#F5F5F5', 300: '#D4D4D4', 500: '#737373', 700: '#404040', 800: '#262626', 900: '#171717' },
  semantic: { success: { 500: '#22C55E' }, error: { 500: '#EF4444' }, warning: { 500: '#F59E0B' } },
  glass: { medium: 'rgba(255, 255, 255, 0.6)', border: 'rgba(204, 197, 185, 0.1)' }
};

const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24 };
const typography = {
  fontFamily: { sans: 'System' },
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' }
};
const accessibility = { touchTarget: { min: 44 } };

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
  accessibilityRole = 'textbox',
  accessibilityState,
  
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

  // Variant styles
  const variantStyles = {
    default: {
      backgroundColor: colors.glass.medium,
      borderColor: colors.glass.border,
    },
    filled: {
      backgroundColor: colors.neutral[100],
      borderColor: colors.neutral[300],
    },
    outlined: {
      backgroundColor: 'transparent',
      borderColor: colors.neutral[300],
    },
    ghost: {
      backgroundColor: 'transparent',
      borderColor: 'transparent',
    },
  };

  // Style computations
  const containerInputStyle = [
    styles.container,
    containerStyle,
  ];

  const labelTextStyle = [
    styles.label,
    {
      color: colors.neutral[700],
      fontSize: typography.fontSize.sm,
      fontFamily: typography.fontFamily.sans,
    },
    labelStyle,
  ];

  const inputContainerStyle = [
    styles.inputContainer,
    variantStyles[variant] || variantStyles.default,
    error && { borderColor: colors.semantic.error[500] },
    success && { borderColor: colors.semantic.success[500] },
    isFocused && { borderColor: colors.primary[600] },
    disabled && { backgroundColor: colors.neutral[100] },
  ];

  const textInputStyle = [
    styles.input,
    {
      fontSize: typography.fontSize[size] || typography.fontSize.base,
      color: colors.neutral[800],
      fontFamily: typography.fontFamily.sans,
    },
    inputStyle,
  ];

  const helperTextStyleCombined = [
    styles.helperText,
    {
      color: colors.neutral[500],
      fontSize: typography.fontSize.xs,
      fontFamily: typography.fontFamily.sans,
    },
    helperTextStyle,
  ];

  const errorTextStyleCombined = [
    styles.errorText,
    {
      color: colors.semantic.error[500],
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
          <Text style={[styles.icon, { color: colors.neutral[500] }]}>
            {rightIcon}
          </Text>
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
            <Text style={[styles.icon, { color: colors.neutral[500] }]}>
              {leftIcon}
            </Text>
          </View>
        )}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderTextColor || colors.neutral[400]}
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
    position: 'relative',
  },
  input: {
    flex: 1,
    textAlignVertical: 'center',
  },
  label: {
    marginBottom: spacing[2],
    fontWeight: typography.fontWeight.medium,
  },
  leftIconContainer: {
    marginRight: spacing[3],
  },
  iconButton: {
    padding: spacing[2],
    marginLeft: spacing[2],
  },
  icon: {
    fontSize: typography.fontSize.lg,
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
