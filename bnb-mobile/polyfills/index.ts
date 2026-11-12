/**
 * Polyfills for React Native compatibility
 * Import this file at the top of your app entry point
 */

import InteractionManager from './InteractionManager';

// Type declaration for global
declare const global: typeof globalThis;

// Polyfill InteractionManager on React Native global object
if (typeof global !== 'undefined') {
  // @ts-ignore
  if (!global.InteractionManager) {
    // @ts-ignore
    global.InteractionManager = InteractionManager;
  }
}

// Also add to react-native module mock for libraries that import it directly
try {
  const RN = require('react-native');
  if (!RN.InteractionManager) {
    RN.InteractionManager = InteractionManager;
  }
} catch (e) {
  // Ignore if react-native is not available
}

export { InteractionManager };
