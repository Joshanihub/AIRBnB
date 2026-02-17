/**
 * Mira Mobile Button Component
 * Modern, accessible, and consistent button implementation
 * with multiple variants, sizes, and states
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Animated,
  View,
} from 'react-native';

import { COLORS, colors, spacing, borderRadius, typography, accessibility } from '../../theme';

const Button = ({
  // Content
  title,
  subtitle,
  icon,
  iconPosition = 'left',
  
  // Variants
  variant = 'primary',
  size = 'medium',
  
  // State
  loading = false,
  disabled = false,
  pressed = false,
  
  // Actions
  onPress,
  onLongPress,
  
  // Style overrides
  style,
  textStyle,
  iconStyle,
  
  // Accessibility
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole = 'button',
  testID,
  
  // Animation
  animated = true,
  
  // Children (for custom content)
  children,
  
  ...props
}) => {
  // Animation value using useState for proper re-rendering
  const [animatedValue] = React.useState(new Animated.Value(1));

  // Handle press animations
  const handlePressIn = () => {
    if (animated && !disabled && !loading) {
      Animated.spring(animatedValue, {
        toValue: 0.95,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (animated && !disabled && !loading) {
      Animated.spring(animatedValue, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    }
  };

  // Get variant styles
  const getVariantStyles = () => {
    const variants = {
      primary: {
        backgroundColor: colors.primary[500],
        borderColor: colors.primary[500],
        color: COLORS.cream,
      },
      secondary: {
        backgroundColor: colors.secondary[500],
        borderColor: colors.secondary[500],
        color: COLORS.cream,
      },
      outline: {
        backgroundColor: 'transparent',
        borderColor: colors.primary[500],
        color: colors.primary[500],
      },
      ghost: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        color: colors.primary[500],
      },
      glass: {
        backgroundColor: colors.glassMorphism?.medium || 'rgba(255, 252, 242, 0.6)',
        borderColor: colors.glassMorphism?.border || 'rgba(204, 197, 185, 0.1)',
        color: COLORS.cream,
      },
      danger: {
        backgroundColor: colors.semantic.error[500],
        borderColor: colors.semantic.error[500],
        color: COLORS.cream,
      },
      neutral: {
        backgroundColor: COLORS.glass,
        borderColor: COLORS.glass,
        color: COLORS.cream,
      },
    };

    return variants[variant] || variants.primary;
  };

  // Get size styles
  const getSizeStyles = () => {
    const sizes = {
      small: {
        paddingHorizontal: spacing[3],
        paddingVertical: spacing[2],
        minHeight: 36,
      },
      medium: {
        paddingHorizontal: spacing[4],
        paddingVertical: spacing[3],
        minHeight: 44,
      },
      large: {
        paddingHorizontal: spacing[6],
        paddingVertical: spacing[4],
        minHeight: 52,
      },
      xl: {
        paddingHorizontal: spacing[8],
        paddingVertical: spacing[5],
        minHeight: 60,
      },
    };

    return sizes[size] || sizes.medium;
  };

  // Get text styles
  const getTextStyles = () => {
    const variantStyles = getVariantStyles();
    const sizeStyles = getSizeStyles();
    
    const baseTextStyle = {
      fontFamily: typography.fontFamily.sans,
      fontWeight: typography.fontWeight.semibold,
      textAlign: 'center',
      color: variantStyles.color,
    };

    const sizeTextStyles = {
      small: { fontSize: typography.fontSize.sm },
      medium: { fontSize: typography.fontSize.base },
      large: { fontSize: typography.fontSize.lg },
      xl: { fontSize: typography.fontSize.xl },
    };

    return {
      ...baseTextStyle,
      ...sizeTextStyles[size] || sizeTextStyles.medium,
    };
  };

  // Combine styles
  const variantStyles = getVariantStyles();
  const sizeStyles = getSizeStyles();
  const textStyles = getTextStyles();

  // Container styles
  const containerStyle = [
    styles.container,
    {
      backgroundColor: disabled ? COLORS.silver : variantStyles.backgroundColor,
      borderColor: disabled ? COLORS.silver : variantStyles.borderColor,
      borderWidth: variant === 'outline' ? 1 : 0,
      borderRadius: borderRadius.lg,
      ...sizeStyles,
    },
    variant === 'glass' && styles.glassEffect,
    style,
  ];

  // Animated transform
  const animatedStyle = animated ? {
    transform: [{ scale: animatedValue }],
  } : {};

  // Render content
  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="small"
          color={variantStyles.color}
          style={styles.loader}
        />
      );
    }

    if (children) {
      return children;
    }

    return (
      <>
        {icon && iconPosition === 'left' && (
          <Text style={[styles.icon, { color: variantStyles.color }, iconStyle]}>
            {icon}
          </Text>
        )}
        
        <View style={styles.textContainer}>
          <Text style={[textStyles, textStyle]}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, { color: variantStyles.color }]}>
              {subtitle}
            </Text>
          )}
        </View>
        
        {icon && iconPosition === 'right' && (
          <Text style={[styles.icon, { color: variantStyles.color }, iconStyle]}>
            {icon}
          </Text>
        )}
      </>
    );
  };

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        style={containerStyle}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        accessible={true}
        accessibilityLabel={accessibilityLabel || title}
        accessibilityHint={accessibilityHint}
        accessibilityRole={accessibilityRole}
        accessibilityState={{
          disabled: disabled || loading,
          busy: loading,
        }}
        testID={testID}
        activeOpacity={0.8}
        {...props}
      >
        {renderContent()}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  glassEffect: {
    backgroundColor: colors.glassMorphism?.medium || 'rgba(255, 252, 242, 0.6)',
    borderWidth: 1,
    borderColor: colors.glassMorphism?.border || 'rgba(204, 197, 185, 0.1)',
  },
  textContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    fontSize: typography.fontSize.lg,
    marginHorizontal: spacing[2],
  },
  subtitle: {
    fontSize: typography.fontSize.xs,
    opacity: 0.8,
    marginTop: spacing[0.5],
    textAlign: 'center',
  },
  loader: {
    marginHorizontal: spacing[2],
  },
});

export default Button;
