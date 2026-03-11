/**
 * Professional Animation Library - World-class animations and transitions
 * Smooth, performant animations with proper cleanup and accessibility
 */

import { Animated, Easing } from 'react-native';

// =============================================================================
// ANIMATION CONFIGURATIONS
// =============================================================================
export const ANIMATION_CONFIGS = {
  // Durations (in ms)
  durations: {
    fast: 150,
    normal: 300,
    slow: 500,
    slower: 800,
  },
  
  // Easing functions
  easing: {
    ease: Easing.ease,
    easeIn: Easing.in(Easing.ease),
    easeOut: Easing.out(Easing.ease),
    easeInOut: Easing.inOut(Easing.ease),
    bounce: Easing.bounce,
    elastic: Easing.elastic(1.2),
    back: Easing.back(1.7),
  },
  
  // Spring configurations
  spring: {
    gentle: {
      tension: 100,
      friction: 8,
    },
    bouncy: {
      tension: 150,
      friction: 4,
    },
    stiff: {
      tension: 200,
      friction: 10,
    },
  },
};

// =============================================================================
// FADE ANIMATIONS
// =============================================================================
export const createFadeAnimation = (value, toValue = 1, duration = ANIMATION_CONFIGS.durations.normal) => {
  return Animated.timing(value, {
    toValue,
    duration,
    easing: ANIMATION_CONFIGS.easing.easeInOut,
    useNativeDriver: true,
  });
};

export const createFadeIn = (duration = ANIMATION_CONFIGS.durations.normal) => {
  return {
    opacity: new Animated.Value(0),
    animate: (value) => createFadeAnimation(value, 1, duration),
  };
};

export const createFadeOut = (duration = ANIMATION_CONFIGS.durations.normal) => {
  return {
    opacity: new Animated.Value(1),
    animate: (value) => createFadeAnimation(value, 0, duration),
  };
};

// =============================================================================
// SLIDE ANIMATIONS
// =============================================================================
export const createSlideAnimation = (value, toValue, duration = ANIMATION_CONFIGS.durations.normal, direction = 'x') => {
  return Animated.timing(value, {
    toValue,
    duration,
    easing: ANIMATION_CONFIGS.easing.easeInOut,
    useNativeDriver: true,
  });
};

export const createSlideIn = (direction = 'left', distance = 100, duration = ANIMATION_CONFIGS.durations.normal) => {
  const axis = direction === 'left' || direction === 'right' ? 'x' : 'y';
  const startValue = direction === 'left' || direction === 'up' ? -distance : distance;
  
  return {
    [axis]: new Animated.Value(startValue),
    animate: (value) => createSlideAnimation(value, 0, duration, axis),
  };
};

export const createSlideOut = (direction = 'left', distance = 100, duration = ANIMATION_CONFIGS.durations.normal) => {
  const axis = direction === 'left' || direction === 'right' ? 'x' : 'y';
  const endValue = direction === 'left' || direction === 'up' ? -distance : distance;
  
  return {
    [axis]: new Animated.Value(0),
    animate: (value) => createSlideAnimation(value, endValue, duration, axis),
  };
};

// =============================================================================
// SCALE ANIMATIONS
// =============================================================================
export const createScaleAnimation = (value, toValue = 1, duration = ANIMATION_CONFIGS.durations.normal) => {
  return Animated.timing(value, {
    toValue,
    duration,
    easing: ANIMATION_CONFIGS.easing.easeInOut,
    useNativeDriver: true,
  });
};

export const createScaleIn = (fromValue = 0.8, duration = ANIMATION_CONFIGS.durations.normal) => {
  return {
    scale: new Animated.Value(fromValue),
    animate: (value) => createScaleAnimation(value, 1, duration),
  };
};

export const createScaleOut = (toValue = 0.8, duration = ANIMATION_CONFIGS.durations.normal) => {
  return {
    scale: new Animated.Value(1),
    animate: (value) => createScaleAnimation(value, toValue, duration),
  };
};

// =============================================================================
// ROTATE ANIMATIONS
// =============================================================================
export const createRotateAnimation = (value, toValue, duration = ANIMATION_CONFIGS.durations.normal) => {
  return Animated.timing(value, {
    toValue,
    duration,
    easing: ANIMATION_CONFIGS.easing.easeInOut,
    useNativeDriver: true,
  });
};

export const createRotateIn = (degrees = 360, duration = ANIMATION_CONFIGS.durations.slow) => {
  return {
    rotate: new Animated.Value(0),
    animate: (value) => createRotateAnimation(value, degrees, duration),
  };
};

export const createRotateOut = (degrees = 360, duration = ANIMATION_CONFIGS.durations.slow) => {
  return {
    rotate: new Animated.Value(0),
    animate: (value) => createRotateAnimation(value, degrees, duration),
  };
};

// =============================================================================
// SPRING ANIMATIONS
// =============================================================================
export const createSpringAnimation = (value, toValue = 1, config = ANIMATION_CONFIGS.spring.gentle) => {
  return Animated.spring(value, {
    toValue,
    useNativeDriver: true,
    ...config,
  });
};

export const createBounceSpring = (toValue = 1) => {
  return {
    scale: new Animated.Value(0),
    animate: (value) => createSpringAnimation(value, toValue, ANIMATION_CONFIGS.spring.bouncy),
  };
};

// =============================================================================
// SEQUENCE ANIMATIONS
// =============================================================================
export const createSequence = (animations, delay = 0) => {
  return Animated.sequence([
    Animated.delay(delay),
    ...animations,
  ]);
};

export const createParallel = (animations) => {
  return Animated.parallel(animations);
};

export const createStagger = (animations, staggerDelay = 100) => {
  return Animated.sequence(
    animations.map((animation, index) => 
      Animated.sequence([
        Animated.delay(index * staggerDelay),
        animation,
      ])
    )
  );
};

// =============================================================================
// COMBINED ANIMATIONS
// =============================================================================
export const createSlideAndFadeIn = (direction = 'left', distance = 100, duration = ANIMATION_CONFIGS.durations.normal) => {
  const fade = createFadeIn(duration);
  const slide = createSlideIn(direction, distance, duration);
  
  return {
    opacity: fade.opacity,
    [direction === 'left' || direction === 'right' ? 'translateX' : 'translateY']: slide[direction === 'left' || direction === 'right' ? 'x' : 'y'],
    animate: (fadeValue, slideValue) => createParallel([
      fade.animate(fadeValue),
      slide.animate(slideValue),
    ]),
  };
};

export const createScaleAndFadeIn = (fromScale = 0.8, duration = ANIMATION_CONFIGS.durations.normal) => {
  const fade = createFadeIn(duration);
  const scale = createScaleIn(fromScale, duration);
  
  return {
    opacity: fade.opacity,
    scale: scale.scale,
    animate: (fadeValue, scaleValue) => createParallel([
      fade.animate(fadeValue),
      scale.animate(scaleValue),
    ]),
  };
};

// =============================================================================
// LOADING ANIMATIONS
// =============================================================================
export const createPulseAnimation = (value, minScale = 0.95, maxScale = 1.05, duration = 1000) => {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(value, {
        toValue: maxScale,
        duration: duration / 2,
        easing: ANIMATION_CONFIGS.easing.easeInOut,
        useNativeDriver: true,
      }),
      Animated.timing(value, {
        toValue: minScale,
        duration: duration / 2,
        easing: ANIMATION_CONFIGS.easing.easeInOut,
        useNativeDriver: true,
      }),
    ])
  );
};

export const createShimmerAnimation = (value, duration = 2000) => {
  return Animated.loop(
    Animated.sequence([
      Animated.timing(value, {
        toValue: 1,
        duration: duration / 2,
        easing: ANIMATION_CONFIGS.easing.easeIn,
        useNativeDriver: true,
      }),
      Animated.timing(value, {
        toValue: 0,
        duration: duration / 2,
        easing: ANIMATION_CONFIGS.easing.easeOut,
        useNativeDriver: true,
      }),
    ])
  );
};

// =============================================================================
// GESTURE ANIMATIONS
// =============================================================================
export const createSwipeAnimation = (value, direction = 'left', threshold = 100) => {
  const toValue = direction === 'left' ? -threshold : threshold;
  
  return Animated.spring(value, {
    toValue,
    useNativeDriver: true,
    ...ANIMATION_CONFIGS.spring.stiff,
  });
};

export const createBounceBackAnimation = (value) => {
  return Animated.spring(value, {
    toValue: 0,
    useNativeDriver: true,
    ...ANIMATION_CONFIGS.spring.gentle,
  });
};

// =============================================================================
// INTERPOLATION HELPERS
// =============================================================================
export const createInterpolation = (value, inputRange, outputRange) => {
  return value.interpolate({
    inputRange,
    outputRange,
    extrapolate: 'clamp',
  });
};

export const createColorInterpolation = (value, colors) => {
  return value.interpolate({
    inputRange: colors.map((_, index) => index / (colors.length - 1)),
    outputRange: colors,
  });
};

export const createPathInterpolation = (value, points) => {
  return value.interpolate({
    inputRange: points.map((_, index) => index / (points.length - 1)),
    outputRange: points,
  });
};

// =============================================================================
// ANIMATION HOOKS
// =============================================================================
export const useAnimation = (initialValue = 0) => {
  const [animatedValue] = React.useState(() => new Animated.Value(initialValue));
  
  const animate = React.useCallback((toValue, duration = ANIMATION_CONFIGS.durations.normal, easing = ANIMATION_CONFIGS.easing.easeInOut) => {
    return Animated.timing(animatedValue, {
      toValue,
      duration,
      easing,
      useNativeDriver: true,
    });
  }, [animatedValue]);
  
  const spring = React.useCallback((toValue, config = ANIMATION_CONFIGS.spring.gentle) => {
    return Animated.spring(animatedValue, {
      toValue,
      useNativeDriver: true,
      ...config,
    });
  }, [animatedValue]);
  
  const reset = React.useCallback(() => {
    animatedValue.setValue(initialValue);
  }, [animatedValue, initialValue]);
  
  return React.useMemo(() => ({
    value: animatedValue,
    animate,
    spring,
    reset,
  }), [animatedValue, animate, spring, reset]);
};

export const useSequentialAnimation = (animations, delay = 0) => {
  const [animatedValues] = React.useState(() => animations.map(() => new Animated.Value(0)));
  
  React.useEffect(() => {
    const sequence = createSequence(
      animations.map((animation, index) => animation(animatedValues[index])),
      delay
    );
    
    sequence.start();
    
    return () => sequence.stop();
  }, [animatedValues, animations, delay]);
  
  return animatedValues;
};

// =============================================================================
// ACCESSIBILITY HELPERS
// =============================================================================
export const respectReducedMotion = (animation) => {
  // In a real implementation, this would check the user's motion preferences
  // and return a simplified or disabled animation if needed
  return animation;
};

export const createAccessibleAnimation = (animation, reducedMotionAlternative = null) => {
  // Check for reduced motion preference and return appropriate animation
  // This is a placeholder - in production, you'd use actual accessibility APIs
  return animation;
};

// =============================================================================
// PERFORMANCE HELPERS
// =============================================================================
export const optimizeAnimationForPerformance = (animation) => {
  // Ensure useNativeDriver is true for compatible animations
  // This is a placeholder for performance optimization logic
  return animation;
};

export const createCompositeAnimation = (animations) => {
  // Combine multiple animations efficiently
  return createParallel(animations);
};

// =============================================================================
// CLEANUP HELPERS
// =============================================================================
export const createCleanupAnimation = (animation) => {
  return {
    start: () => animation.start(),
    stop: () => animation.stop(),
    reset: () => animation.reset(),
  };
};

export const useAnimationCleanup = (animations) => {
  React.useEffect(() => {
    return () => {
      animations.forEach(animation => animation.stop());
    };
  }, [animations]);
};
