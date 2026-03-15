/**
 * Enhanced Animation Hook - World-Class Mobile UX
 * Smooth transitions, micro-interactions, and performance
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Animated, Easing } from 'react-native';
import { useTheme } from '../theme/useTheme';
import { designTokens } from '../theme/design-tokens';

const { animation } = designTokens;

export const useAnimation = () => {
  const { theme } = useTheme();
  const animationRefs = useRef(new Map());

  // Create animated value with caching
  const createAnimatedValue = useCallback((initialValue = 0, key) => {
    if (key && animationRefs.current.has(key)) {
      return animationRefs.current.get(key);
    }
    
    const animatedValue = new Animated.Value(initialValue);
    if (key) {
      animationRefs.current.set(key, animatedValue);
    }
    
    return animatedValue;
  }, []);

  // Animate to value with spring physics
  const animateToValue = useCallback((animatedValue, toValue, config = {}) => {
    const defaultConfig = {
      duration: animation.duration.normal,
      useNativeDriver: true,
      easing: theme.isReducedMotion ? Easing.linear : Easing.bezier(0.25, 0.1, 0.25, 1),
      ...config,
    };

    return Animated.spring(animatedValue, {
      toValue,
      ...defaultConfig,
      ...config,
    });
  }, [theme.isReducedMotion]);

  // Animate with timing
  const animateTiming = useCallback((animatedValue, toValue, config = {}) => {
    const defaultConfig = {
      duration: animation.duration.normal,
      useNativeDriver: true,
      easing: theme.isReducedMotion ? Easing.linear : Easing.easeInOut,
      ...config,
    };

    return Animated.timing(animatedValue, {
      toValue,
      ...defaultConfig,
      ...config,
    });
  }, [theme.isReducedMotion]);

  // Fade in animation
  const fadeIn = useCallback((duration = animation.duration.normal) => {
    // Create animated value
    const value = createAnimatedValue(0, 'fadeIn');
    const animation = animateTiming(value, 1, {
      duration: theme.isReducedMotion ? 0 : duration,
    });
    
    return {
      value,
      start: () => animation.start(),
      stop: () => value.stopAnimation(),
    };
  }, [animateTiming, theme.isReducedMotion, createAnimatedValue]);

  // Fade out animation
  const fadeOut = useCallback((animatedValue, duration = animation.duration.normal) => {
    return animateTiming(animatedValue, 0, {
      duration: theme.isReducedMotion ? 0 : duration,
    });
  }, [animateTiming, theme.isReducedMotion]);

  // Slide in from right
  const slideInRight = useCallback((duration = animation.duration.slow) => {
    // Create animated value
    const value = createAnimatedValue(100, 'slideInRight');
    const animation = animateTiming(value, 0, {
      duration: theme.isReducedMotion ? 0 : duration,
      easing: Easing.bezier(0.25, 0.46, 0.45, 0.94),
    });
    
    return {
      value,
      start: () => animation.start(),
      stop: () => value.stopAnimation(),
    };
  }, [animateTiming, theme.isReducedMotion, createAnimatedValue]);

  // Slide out to right
  const slideOutRight = useCallback((animatedValue, duration = animation.duration.slow) => {
    return animateTiming(animatedValue, 1, {
      duration: theme.isReducedMotion ? 0 : duration,
      easing: Easing.bezier(0.55, 0.085, 0.68, 0.53),
    });
  }, [animateTiming, theme.isReducedMotion]);

  // Scale in animation
  const scaleIn = useCallback((animatedValue, duration = animation.duration.normal) => {
    // Create animated value if not provided
    const value = animatedValue || createAnimatedValue(0, 'scaleIn');
    return animateTiming(value, 1, {
      duration: theme.isReducedMotion ? 0 : duration,
      easing: Easing.elastic(1.2, 1),
    });
  }, [animateTiming, theme.isReducedMotion, createAnimatedValue]);

  // Scale out animation
  const scaleOut = useCallback((animatedValue, duration = animation.duration.normal) => {
    return animateTiming(animatedValue, 0, {
      duration: theme.isReducedMotion ? 0 : duration,
      easing: Easing.elastic(1.2, 1),
    });
  }, [animateTiming, theme.isReducedMotion]);

  // Pulse animation
  const pulse = useCallback((animatedValue, duration = animation.duration.slow) => {
    if (theme.isReducedMotion) return;

    return Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1.1,
          duration: duration / 2,
          easing: Easing.inOut(Easing.quad),
        }),
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: duration / 2,
          easing: Easing.inOut(Easing.quad),
        }),
      ])
    );
  }, [theme.isReducedMotion]);

  // Shake animation
  const shake = useCallback((animatedValue, duration = animation.duration.fast) => {
    if (theme.isReducedMotion) return;

    return Animated.sequence([
      Animated.timing(animatedValue, {
        toValue: 10,
        duration: duration / 4,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: -10,
        duration: duration / 4,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 10,
        duration: duration / 4,
        useNativeDriver: true,
      }),
      Animated.timing(animatedValue, {
        toValue: 0,
        duration: duration / 4,
        useNativeDriver: true,
      }),
    ]);
  }, [theme.isReducedMotion]);

  // Bounce animation
  const bounce = useCallback((animatedValue, duration = animation.duration.slow) => {
    return animateTiming(animatedValue, 1, {
      duration: theme.isReducedMotion ? 0 : duration,
      easing: Easing.bounce,
    });
  }, [animateTiming, theme.isReducedMotion]);

  // Create interpolated styles
  const createInterpolation = useCallback((animatedValue, config) => {
    return animatedValue.interpolate(config);
  }, []);

  // Create parallel animation
  const parallel = useCallback((animations) => {
    return Animated.parallel(animations);
  }, []);

  // Create sequence animation
  const sequence = useCallback((animations) => {
    return Animated.sequence(animations);
  }, []);

  // Create stagger animation
  const stagger = useCallback((animations, delay = 50) => {
    return Animated.stagger(delay, animations);
  }, []);

  // Cleanup animations on unmount
  useEffect(() => {
    return () => {
      const currentRefs = animationRefs.current;
      currentRefs.forEach((animatedValue) => {
        animatedValue.stopAnimation();
      });
      currentRefs.clear();
    };
  }, [animationRefs]);

  return {
    // Core animation methods
    createAnimatedValue,
    animateToValue,
    animateTiming,
    
    // Preset animations
    fadeIn,
    fadeOut,
    slideInRight,
    slideOutRight,
    scaleIn,
    scaleOut,
    pulse,
    shake,
    bounce,
    
    // Composition methods
    createInterpolation,
    parallel,
    sequence,
    stagger,
    
    // Animation values from design tokens
    durations: animation.duration,
    easing: animation.easing,
  };
};

export default useAnimation;
