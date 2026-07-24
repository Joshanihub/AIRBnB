/**
 * Professional Loading Spinner Component - World-class loading states
 * Multiple variants with smooth animations and accessibility
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Loader } from 'lucide-react-native';import { Colors } from '../../constants/colors';


// =============================================================================
// THEME CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  success: Colors.success,
  error: Colors.error,
  warning: Colors.warning,
};

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
const borderRadius = { sm: 8, md: 12, lg: 16, xl: 20 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
const LoadingSpinner = ({ 
  size = 'medium',
  color = 'accent',
  text,
  overlay = false,
  variant = 'default',
  style,
}) => {
  // Size configurations
  const sizeConfig = {
    small: { spinner: 20, text: 12, spacing: 8 },
    medium: { spinner: 24, text: 14, spacing: 12 },
    large: { spinner: 32, text: 16, spacing: 16 },
    xlarge: { spinner: 40, text: 18, spacing: 20 },
  };

  const currentSize = sizeConfig[size] || sizeConfig.medium;
  const spinnerColor = COLORS[color] || COLORS.accent;

  // Render different variants
  const renderContent = () => {
    switch (variant) {
      case 'dots':
        return <DotsSpinner size={currentSize} color={spinnerColor} />;
      case 'pulse':
        return <PulseSpinner size={currentSize} color={spinnerColor} />;
      case 'wave':
        return <WaveSpinner size={currentSize} color={spinnerColor} />;
      default:
        return (
          <ActivityIndicator 
            size={currentSize.spinner} 
            color={spinnerColor}
            style={styles.spinner}
          />
        );
    }
  };

  const content = (
    <View style={[
      styles.container,
      overlay && styles.overlay,
      style
    ]}>
      <View style={styles.content}>
        {renderContent()}
        {text && (
          <Text style={[
            styles.text,
            { fontSize: currentSize.text, marginTop: currentSize.spacing }
          ]}>
            {text}
          </Text>
        )}
      </View>
    </View>
  );

  return content;
};

// =============================================================================
// SPECIALIZED SPINNER COMPONENTS
// =============================================================================
const DotsSpinner = ({ size, color }) => {
  const [animatedValues] = React.useState(() => 
    Array(3).fill().map(() => new Animated.Value(0))
  );

  React.useEffect(() => {
    const animations = animatedValues.map((value, index) => 
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 600,
            delay: index * 200,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      )
    );

    animations.forEach(animation => animation.start());
    
    return () => animations.forEach(animation => animation.stop());
  }, [animatedValues]);

  return (
    <View style={styles.dotsContainer}>
      {animatedValues.map((value, index) => (
        <Animated.View
          key={index}
          style={[
            styles.dot,
            {
              width: size.spinner / 3,
              height: size.spinner / 3,
              backgroundColor: color,
              transform: [{ scale: value }],
              opacity: value,
            }
          ]}
        />
      ))}
    </View>
  );
};

const PulseSpinner = ({ size, color }) => {
  const [animatedValue] = React.useState(() => new Animated.Value(0));

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    
    return () => animation.stop();
  }, [animatedValue]);

  return (
    <Animated.View
      style={[
        styles.pulseDot,
        {
          width: size.spinner,
          height: size.spinner,
          backgroundColor: color,
          transform: [{ scale: animatedValue }],
          opacity: animatedValue,
        }
      ]}
    />
  );
};

const WaveSpinner = ({ size, color }) => {
  const [animatedValues] = React.useState(() => 
    Array(3).fill().map(() => new Animated.Value(0))
  );

  React.useEffect(() => {
    const animations = animatedValues.map((value, index) => 
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 800,
            delay: index * 150,
            useNativeDriver: true,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      )
    );

    animations.forEach(animation => animation.start());
    
    return () => animations.forEach(animation => animation.stop());
  }, [animatedValues]);

  return (
    <View style={styles.waveContainer}>
      {animatedValues.map((value, index) => (
        <Animated.View
          key={index}
          style={[
            styles.waveBar,
            {
              width: size.spinner / 8,
              height: size.spinner,
              backgroundColor: color,
              transform: [{ scaleY: value }],
              opacity: value,
            }
          ]}
        />
      ))}
    </View>
  );
};

// =============================================================================
// SKELETON LOADING COMPONENT
// =============================================================================
const SkeletonLoader = ({ 
  width = '100%', 
  height = 20, 
  variant = 'default',
  style 
}) => {
  const [animatedValue] = React.useState(() => new Animated.Value(0));

  React.useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    
    return () => animation.stop();
  }, [animatedValue]);

  const skeletonStyle = variant === 'circle' 
    ? { width, height, borderRadius: width / 2 }
    : { width, height, borderRadius: borderRadius.sm };

  return (
    <Animated.View
      style={[
        styles.skeleton,
        skeletonStyle,
        {
          opacity: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0.3, 0.7],
          }),
        },
        style
      ]}
    />
  );
};

// =============================================================================
// CARD SKELETON COMPONENT
// =============================================================================
const CardSkeleton = () => (
  <View style={styles.cardSkeleton}>
    <SkeletonLoader width="100%" height={120} variant="default" />
    <View style={styles.cardSkeletonContent}>
      <SkeletonLoader width="80%" height={16} style={{ marginBottom: spacing.sm }} />
      <SkeletonLoader width="60%" height={14} style={{ marginBottom: spacing.sm }} />
      <SkeletonLoader width="40%" height={12} />
    </View>
  </View>
);

// =============================================================================
// LIST SKELETON COMPONENT
// =============================================================================
const ListSkeleton = ({ items = 3 }) => (
  <View style={styles.listSkeleton}>
    {Array(items).fill().map((_, index) => (
      <View key={index} style={styles.listSkeletonItem}>
        <SkeletonLoader width={50} height={50} variant="circle" />
        <View style={styles.listSkeletonContent}>
          <SkeletonLoader width="70%" height={16} style={{ marginBottom: spacing.xs }} />
          <SkeletonLoader width="50%" height={12} />
        </View>
      </View>
    ))}
  </View>
);

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(37, 36, 34, 0.8)',
    zIndex: 1000,
  },
  content: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  spinner: {
    marginBottom: spacing.xs,
  },
  text: {
    color: COLORS.cream,
    textAlign: 'center',
    fontWeight: typography.fontWeight.medium,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dot: {
    borderRadius: 9999,
  },
  pulseDot: {
    borderRadius: 9999,
  },
  waveContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
  },
  waveBar: {
    borderRadius: borderRadius.sm,
  },
  skeleton: {
    backgroundColor: COLORS.glass,
  },
  cardSkeleton: {
    backgroundColor: COLORS.dark,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardSkeletonContent: {
    marginTop: spacing.md,
  },
  listSkeleton: {
    gap: spacing.md,
  },
  listSkeletonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: COLORS.dark,
    borderRadius: borderRadius.md,
  },
  listSkeletonContent: {
    flex: 1,
  },
});

// Export components
export {
  LoadingSpinner as default,
  SkeletonLoader,
  CardSkeleton,
  ListSkeleton,
};
