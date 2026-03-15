/**
 * Enhanced Gesture System - World-Class Mobile UX
 * Swipe actions, pull-to-refresh, and interactive gestures
 */

import { useState, useRef, useCallback } from 'react';
import { 
  PanGestureHandler, 
  TapGestureHandler, 
  LongPressGestureHandler,
  State,
  Direction
} from 'react-native-gesture-handler';
import { Animated } from 'react-native';
import { useAnimation } from '../hooks/useAnimation';
import { useTheme } from '../theme/useTheme';

export const useGestures = () => {
  const { theme } = useTheme();
  const { createAnimatedValue, animateTiming, createInterpolation } = useAnimation();
  
  // Use refs for values that need to persist across renders
  const lastTapTime = useRef(0);
  const lastScale = useRef(1);
  
  // Pull to refresh gesture
  const pullToRefresh = useCallback((onRefresh) => {
    const pullDistance = createAnimatedValue(0);
    const refreshThreshold = 80;
    
    const onGestureEvent = Animated.event(
      [{ nativeEvent: { translationY: pullDistance } }],
      { useNativeDriver: false }
    );

    const panGesture = PanGestureHandler()
      .onGestureEvent(onGestureEvent)
      .onHandlerStateChange((event) => {
        if (event.nativeEvent.state === State.END) {
          pullDistance.addListener(({value}) => {
            const distance = Math.abs(value);
            
            if (distance > refreshThreshold) {
              // Trigger refresh
              onRefresh();
              
              // Reset pull distance
              animateTiming(pullDistance, 0, {
                duration: 300,
                easing: 'easeOut',
              }).start();
            } else {
              // Animate back to position
              animateTiming(pullDistance, 0, {
                duration: 200,
                easing: 'easeOut',
              }).start();
            }
            
            pullDistance.removeAllListeners();
          });
        }
      });

    return {
      gesture: panGesture,
      pullDistance,
      refreshIndicatorOpacity: createInterpolation(pullDistance, {
        inputRange: [0, refreshThreshold, refreshThreshold + 20],
        outputRange: [0, 1, 1],
      }),
    };
  }, [createAnimatedValue, animateTiming, createInterpolation]);

  // Swipe to delete gesture
  const swipeToDelete = useCallback((onDelete, threshold = 100) => {
    const translateX = createAnimatedValue(0);
    const itemHeight = createAnimatedValue(60);
    const opacity = createAnimatedValue(1);
    
    const onGestureEvent = Animated.event(
      [{ nativeEvent: { translationX: translateX } }],
      { useNativeDriver: true }
    );

    const panGesture = PanGestureHandler()
      .onGestureEvent(onGestureEvent)
      .onHandlerStateChange((event) => {
        if (event.nativeEvent.state === State.END) {
          const { translationX: tx } = event.nativeEvent;
          
          if (tx < -threshold) {
            // Swipe left - delete action
            animateTiming(translateX, -300, {
              duration: 200,
              easing: 'easeOut',
            }).start();
            
            animateTiming(opacity, 0, {
              duration: 150,
            }).start();
            
            animateTiming(itemHeight, 0, {
              duration: 200,
              easing: 'easeOut',
            }).start(() => {
              onDelete();
            });
          } else {
            // Animate back to position
            animateTiming(translateX, 0, {
              duration: 200,
              easing: 'easeOut',
            }).start();
          }
        }
      });

    return {
      gesture: panGesture,
      translateX,
      opacity,
      itemHeight,
      deleteButtonOpacity: createInterpolation(translateX, {
        inputRange: [-threshold, -threshold + 20, 0],
        outputRange: [1, 1, 0],
      }),
    };
  }, [createAnimatedValue, animateTiming, createInterpolation]);

  // Swipe to reveal actions
  const swipeToReveal = useCallback((onLeftAction, onRightAction, threshold = 75) => {
    const translateX = createAnimatedValue(0);
    const leftActionOpacity = createAnimatedValue(0);
    const rightActionOpacity = createAnimatedValue(0);
    
    const onGestureEvent = Animated.event(
      [{ nativeEvent: { translationX: translateX } }],
      { useNativeDriver: true }
    );

    const panGesture = PanGestureHandler()
      .onGestureEvent(onGestureEvent)
      .onHandlerStateChange((event) => {
        if (event.nativeEvent.state === State.END) {
          const { translationX: tx } = event.nativeEvent;
          
          if (tx < -threshold) {
            // Swipe left - reveal left action
            animateTiming(leftActionOpacity, 1, {
              duration: 150,
              easing: 'easeOut',
            }).start();
            animateTiming(rightActionOpacity, 0, {
              duration: 150,
              easing: 'easeOut',
            }).start();
          } else if (tx > threshold) {
            // Swipe right - reveal right action
            animateTiming(rightActionOpacity, 1, {
              duration: 150,
              easing: 'easeOut',
            }).start();
            animateTiming(leftActionOpacity, 0, {
              duration: 150,
              easing: 'easeOut',
            }).start();
          } else {
            // Animate back to position
            animateTiming(translateX, 0, {
              duration: 200,
              easing: 'easeOut',
            }).start();
            
            // Hide both actions
            animateTiming(leftActionOpacity, 0, {
              duration: 150,
              easing: 'easeOut',
            }).start();
            animateTiming(rightActionOpacity, 0, {
              duration: 150,
              easing: 'easeOut',
            }).start();
          }
        }
      });

    return {
      gesture: panGesture,
      translateX,
      leftActionOpacity,
      rightActionOpacity,
      reset: () => {
        animateTiming(translateX, 0, {
          duration: 200,
          easing: 'easeOut',
        }).start();
        animateTiming(leftActionOpacity, 0, {
          duration: 150,
          easing: 'easeOut',
        }).start();
        animateTiming(rightActionOpacity, 0, {
          duration: 150,
          easing: 'easeOut',
        }).start();
      },
    };
  }, [createAnimatedValue, animateTiming]);

  // Long press gesture
  const longPress = useCallback((onLongPress, duration = 500) => {
    const scale = createAnimatedValue(1);
    
    const longPressGesture = LongPressGestureHandler()
      .onHandlerStateChange((event) => {
        if (event.nativeEvent.state === State.ACTIVE) {
          // Scale down slightly
          animateTiming(scale, 0.95, {
            duration: 100,
            easing: 'easeOut',
          }).start();
        } else if (event.nativeEvent.state === State.END) {
          // Scale back up
          animateTiming(scale, 1, {
            duration: 100,
            easing: 'easeOut',
          }).start();
          
          // Trigger long press action
          if (event.nativeEvent.durationMs > duration) {
            onLongPress();
          }
        }
      });

    return {
      gesture: longPressGesture,
      scale,
    };
  }, [createAnimatedValue, animateTiming]);

  // Double tap gesture
  const doubleTap = useCallback((onDoubleTap, timeout = 300) => {
    const scale = createAnimatedValue(1);
    
    const tapGesture = TapGestureHandler()
      .onHandlerStateChange((event) => {
        if (event.nativeEvent.state === State.ACTIVE) {
          const currentTime = Date.now();
          
          // Scale down on tap
          animateTiming(scale, 0.9, {
            duration: 50,
            easing: 'easeOut',
          }).start(() => {
            // Scale back up
            animateTiming(scale, 1, {
              duration: 100,
              easing: 'easeOut',
            }).start();
          });
          
          // Check for double tap
          if (currentTime - lastTapTime.current < timeout) {
            onDoubleTap();
          }
          
          lastTapTime.current = currentTime;
        }
      });

    return {
      gesture: tapGesture,
      scale,
    };
  }, [createAnimatedValue, animateTiming]);

  // Pinch to zoom gesture
  const pinchToZoom = useCallback((onZoom, minScale = 0.5, maxScale = 3) => {
    const scale = createAnimatedValue(1);
    
    const onGestureEvent = Animated.event(
      [{ nativeEvent: { scale } }],
      { useNativeDriver: true }
    );

    const pinchGesture = PinchGestureHandler()
      .onGestureEvent(onGestureEvent)
      .onHandlerStateChange((event) => {
        if (event.nativeEvent.state === State.ACTIVE) {
          const newScale = event.nativeEvent.scale;
          const clampedScale = Math.max(minScale, Math.min(maxScale, newScale));
          lastScale.current = clampedScale;
        } else if (event.nativeEvent.state === State.END) {
          onZoom(lastScale.current);
        }
      });

    return {
      gesture: pinchGesture,
      scale,
      reset: () => {
        animateTiming(scale, 1, {
          duration: 200,
          easing: 'easeOut',
        }).start();
        lastScale.current = 1;
      },
    };
  }, [createAnimatedValue, animateTiming]);

  return {
    pullToRefresh,
    swipeToDelete,
    swipeToReveal,
    longPress,
    doubleTap,
    pinchToZoom,
    
    // Utility functions
    createAnimatedValue,
    animateTiming,
    createInterpolation,
  };
};

export default useGestures;
