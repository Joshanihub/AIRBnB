/**
 * Mira Mobile Button Component
 * Fixed for dark theme compatibility
 */

import React from 'react';import { Colors } from '../../constants/colors';

import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  View,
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

const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 12: 48 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32, full: 9999 };
const typography = {
  fontFamily: { sans: 'System' },
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '5xl': 48 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700', black: '900' },
  lineHeight: { tight: 1.25, normal: 1.5, relaxed: 1.625 }
};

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

  // Get variant styles - all using dark theme
  const getVariantStyles = () => {
    const variants = {
      primary: {
        backgroundColor: COLORS.accent,
        borderColor: COLORS.accent,
        color: COLORS.cream,
      },
      secondary: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
        color: COLORS.cream,
      },
      outline: {
        backgroundColor: 'transparent',
        borderColor: COLORS.accent,
        color: COLORS.accent,
      },
      ghost: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
        color: COLORS.accent,
      },
      glass: {
        backgroundColor: 'rgba(64, 61, 57, 0.65)',
        borderColor: 'rgba(204, 197, 185, 0.1)',
        color: COLORS.cream,
      },
      danger: {
        backgroundColor: COLORS.error,
        borderColor: COLORS.error,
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
      backgroundColor: disabled ? 'rgba(64, 61, 57, 0.5)' : variantStyles.backgroundColor,
      borderColor: disabled ? 'rgba(64, 61, 57, 0.5)' : variantStyles.borderColor,
      borderWidth: variant === 'outline' ? 1.5 : 0,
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
          <View style={styles.iconLeft}>
            {icon}
          </View>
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
          <View style={styles.iconRight}>
            {icon}
          </View>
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
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  textContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1,
  },
  iconLeft: {
    marginRight: spacing[2],
  },
  iconRight: {
    marginLeft: spacing[2],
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
