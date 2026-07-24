/**
 * Advanced Gesture Handler - World-class gesture-based navigation
 * Swipe, pinch, pan, and advanced touch interactions
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';import { Colors } from '../../constants/colors';

import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import {
  PanGestureHandler,
  Swipeable,
  TapGestureHandler,
  LongPressGestureHandler,
  PinchGestureHandler,
  State,
} from 'react-native-gesture-handler';

// =============================================================================
// GESTURE CONFIGURATIONS
// =============================================================================
const GESTURE_CONFIGS = {
  swipe: {
    velocityThreshold: 500,
    directionalOffsetThreshold: 80,
  },
  pan: {
    activeOffsetX: [-10, 10],
    activeOffsetY: [-10, 10],
  },
  pinch: {
    minPointers: 2,
    maxPointers: 2,
  },
  tap: {
    maxDurationMs: 250,
    maxDelayMs: 250,
    maxDeltaX: 10,
    maxDeltaY: 10,
  },
  longPress: {
    minDurationMs: 500,
    maxDelayMs: 1000,
    maxDeltaX: 10,
    maxDeltaY: 10,
  },
};

// =============================================================================
// SWIPE GESTURE COMPONENT
// =============================================================================
export const SwipeGesture = ({ 
  children, 
  onSwipeLeft, 
  onSwipeRight, 
  onSwipeUp, 
  onSwipeDown,
  enabled = true,
  style 
}) => {
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const handleGestureEvent = useCallback((event) => {
    setTranslateX(event.nativeEvent.translationX);
    setTranslateY(event.nativeEvent.translationY);
  }, []);

  const handleHandlerStateChange = useCallback((event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      setIsSwiping(true);
    } else if (event.nativeEvent.state === State.END) {
      const { translationX, translationY, velocityX, velocityY } = event.nativeEvent;
      
      const shouldSwipeLeft = translationX < -50 && velocityX < -500;
      const shouldSwipeRight = translationX > 50 && velocityX > 500;
      const shouldSwipeUp = translationY < -50 && velocityY < -500;
      const shouldSwipeDown = translationY > 50 && velocityY > -500;

      if (shouldSwipeLeft && onSwipeLeft) {
        onSwipeLeft();
        setTranslateX(-300);
        setTimeout(() => setTranslateX(0), 300);
      } else if (shouldSwipeRight && onSwipeRight) {
        onSwipeRight();
        setTranslateX(300);
        setTimeout(() => setTranslateX(0), 300);
      } else if (shouldSwipeUp && onSwipeUp) {
        onSwipeUp();
        setTranslateY(-300);
        setTimeout(() => setTranslateY(0), 300);
      } else if (shouldSwipeDown && onSwipeDown) {
        onSwipeDown();
        setTranslateY(300);
        setTimeout(() => setTranslateY(0), 300);
      } else {
        // Reset to center
        setTranslateX(0);
        setTranslateY(0);
      }
      
      setIsSwiping(false);
    }
  }, [onSwipeLeft, onSwipeRight, onSwipeUp, onSwipeDown]);

  return (
    <PanGestureHandler
      onGestureEvent={handleGestureEvent}
      onHandlerStateChange={handleHandlerStateChange}
      enabled={enabled}
    >
      <Animated.View 
        style={[
          style,
          {
            transform: [
              { translateX },
              { translateY },
            ],
          },
        ]}
      >
        {children}
      </Animated.View>
    </PanGestureHandler>
  );
};

// =============================================================================
// SWIPEABLE LIST ITEM COMPONENT
// =============================================================================
export const SwipeableListItem = ({ 
  children, 
  leftActions, 
  rightActions, 
  onSwipeOpen, 
  onSwipeClose,
  style 
}) => {
  const [translateX, setTranslateX] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  const handleGestureEvent = useCallback((event) => {
    setTranslateX(event.nativeEvent.translationX);
  }, []);

  const handleHandlerStateChange = useCallback((event) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX, velocityX } = event.nativeEvent;
      const threshold = 100;
      const velocityThreshold = 500;
      
      if (Math.abs(velocityX) > velocityThreshold || Math.abs(translationX) > threshold) {
        // Determine which side to open
        if (translationX > 0 && leftActions) {
          setTranslateX(leftActions.width || 80);
          setIsOpen(true);
          onSwipeOpen?.('left');
        } else if (translationX < 0 && rightActions) {
          setTranslateX(-(rightActions.width || 80));
          setIsOpen(true);
          onSwipeOpen?.('right');
        } else {
          setTranslateX(0);
          setIsOpen(false);
          onSwipeClose?.();
        }
      } else {
        setTranslateX(0);
        setIsOpen(false);
        onSwipeClose?.();
      }
    }
  }, [leftActions, rightActions, onSwipeOpen, onSwipeClose]);

  const closeSwipe = useCallback(() => {
    setTranslateX(0);
    setIsOpen(false);
    onSwipeClose?.();
  }, [onSwipeClose]);

  return (
    <View style={styles.swipeableContainer}>
      {/* Left Actions */}
      {leftActions && (
        <Animated.View 
          style={[
            styles.swipeActions,
            styles.leftActions,
            { backgroundColor: leftActions.color || Colors.success }
          ]}
        >
          {leftActions.component?.({ close: closeSwipe })}
        </Animated.View>
      )}
      
      {/* Right Actions */}
      {rightActions && (
        <Animated.View 
          style={[
            styles.swipeActions,
            styles.rightActions,
            { backgroundColor: rightActions.color || Colors.error }
          ]}
        >
          {rightActions.component?.({ close: closeSwipe })}
        </Animated.View>
      )}
      
      {/* Main Content */}
      <PanGestureHandler 
        onGestureEvent={handleGestureEvent}
        onHandlerStateChange={handleHandlerStateChange}
      >
        <Animated.View 
          style={[
            style,
            {
              transform: [{ translateX }],
            },
          ]}
        >
          {children}
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

// =============================================================================
// PINCH TO ZOOM COMPONENT
// =============================================================================
export const PinchToZoom = ({ 
  children, 
  minScale = 0.5, 
  maxScale = 3, 
  onZoomStart,
  onZoomEnd,
  style 
}) => {
  const [scale, setScale] = useState(1);
  const [isZooming, setIsZooming] = useState(false);

  const handleGestureEvent = useCallback((event) => {
    setScale(event.nativeEvent.scale);
  }, []);

  const handleHandlerStateChange = useCallback((event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      setIsZooming(true);
      onZoomStart?.();
    } else if (event.nativeEvent.state === State.END) {
      // Snap to nearest 0.5 increment
      const currentScale = event.nativeEvent.scale;
      const snappedScale = Math.round(currentScale * 2) / 2;
      
      setScale(snappedScale);
      setIsZooming(false);
      onZoomEnd?.(snappedScale);
    }
  }, [onZoomStart, onZoomEnd]);

  const resetZoom = useCallback(() => {
    setScale(1);
    setIsZooming(false);
  }, []);

  return (
    <PinchGestureHandler
      onGestureEvent={handleGestureEvent}
      onHandlerStateChange={handleHandlerStateChange}
      minPointers={GESTURE_CONFIGS.pinch.minPointers}
      maxPointers={GESTURE_CONFIGS.pinch.maxPointers}
    >
      <Animated.View 
        style={[
          style,
          {
            transform: [{ scale }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </PinchGestureHandler>
  );
};

// =============================================================================
// TAP GESTURE COMPONENT
// =============================================================================
export const TapGesture = ({ 
  children, 
  onTap, 
  onDoubleTap,
  numberOfTaps = 1,
  style 
}) => {
  const [scale, setScale] = useState(1);

  const handleHandlerStateChange = useCallback((event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      setScale(0.95);
    } else if (event.nativeEvent.state === State.END) {
      setScale(1);
      
      if (numberOfTaps === 1) {
        onTap?.();
      } else if (numberOfTaps === 2) {
        onDoubleTap?.();
      }
    }
  }, [onTap, onDoubleTap, numberOfTaps]);

  return (
    <TapGestureHandler
      onHandlerStateChange={handleHandlerStateChange}
      numberOfTaps={numberOfTaps}
      maxDurationMs={GESTURE_CONFIGS.tap.maxDurationMs}
      maxDelayMs={GESTURE_CONFIGS.tap.maxDelayMs}
      maxDeltaX={GESTURE_CONFIGS.tap.maxDeltaX}
      maxDeltaY={GESTURE_CONFIGS.tap.maxDeltaY}
    >
      <Animated.View 
        style={[
          style,
          {
            transform: [{ scale }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </TapGestureHandler>
  );
};

// =============================================================================
// LONG PRESS GESTURE COMPONENT
// =============================================================================
export const LongPressGesture = ({ 
  children, 
  onLongPress, 
  minDurationMs = 500,
  style 
}) => {
  const [scale, setScale] = useState(1);
  const [isPressed, setIsPressed] = useState(false);

  const handleHandlerStateChange = useCallback((event) => {
    if (event.nativeEvent.state === State.ACTIVE) {
      setIsPressed(true);
      setScale(0.95);
    } else if (event.nativeEvent.state === State.END) {
      setIsPressed(false);
      setScale(1);
      
      if (isPressed) {
        onLongPress?.();
      }
    }
  }, [isPressed, onLongPress]);

  return (
    <LongPressGestureHandler
      onHandlerStateChange={handleHandlerStateChange}
      minDurationMs={minDurationMs}
      maxDelayMs={GESTURE_CONFIGS.longPress.maxDelayMs}
      maxDeltaX={GESTURE_CONFIGS.longPress.maxDeltaX}
      maxDeltaY={GESTURE_CONFIGS.longPress.maxDeltaY}
    >
      <Animated.View 
        style={[
          style,
          {
            transform: [{ scale }],
          },
        ]}
      >
        {children}
      </Animated.View>
    </LongPressGestureHandler>
  );
};

// =============================================================================
// ANIMATION HOOKS
// =============================================================================
export const useFadeAnimation = (isVisible = true, duration = 300) => {
  const [opacity, setOpacity] = useState(isVisible ? 1 : 0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOpacity(isVisible ? 1 : 0);
    }, 0);
    return () => clearTimeout(timer);
  }, [isVisible, duration]);

  return {
    opacity,
  };
};

export const useScaleAnimation = (isVisible = true, duration = 300) => {
  const [scale, setScale] = useState(isVisible ? 1 : 0.8);

  useEffect(() => {
    const timer = setTimeout(() => {
      setScale(isVisible ? 1 : 0.8);
    }, 0);
    return () => clearTimeout(timer);
  }, [isVisible]);

  return {
    scale,
  };
};

export const useSlideAnimation = (isVisible = true, direction = 'up', duration = 300) => {
  const [translateY, setTranslateY] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const toValue = isVisible ? 0 : direction === 'up' ? 100 : -100;
      setTranslateY(toValue);
    }, 0);
    return () => clearTimeout(timer);
  }, [isVisible, direction]);

  return {
    translateY,
  };
};

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  swipeableContainer: {
    position: 'relative',
    overflow: 'hidden',
  },
  swipeActions: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leftActions: {
    left: 0,
  },
  rightActions: {
    right: 0,
  },
});

const AdvancedGestureHandler = {
  SwipeGesture,
  SwipeableListItem,
  PinchToZoom,
  TapGesture,
  LongPressGesture,
  useFadeAnimation,
  useScaleAnimation,
  useSlideAnimation,
};

export default AdvancedGestureHandler;
