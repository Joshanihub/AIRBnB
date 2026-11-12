import * as Sentry from "@sentry/react-native";
import { Platform } from "react-native";

const integrations = [];

// Only add ReactNativeTracing for native platforms (iOS/Android)
if (Platform.OS !== 'web') {
  try {
    // Check if ReactNativeTracing is available and valid
    if (Sentry.reactNativeTracingIntegration) {
      // For @sentry/react-native v5+
      integrations.push(
        Sentry.reactNativeTracingIntegration({
          // Track fetch/XHR requests
          traceFetch: true,
          traceXHR: true,
          
          // Track user interactions
          enableUserInteractionTracing: true,
        })
      );
    } else if (Sentry.ReactNativeTracing && typeof Sentry.ReactNativeTracing === 'function') {
      // For older versions
      integrations.push(
        new Sentry.ReactNativeTracing({
          traceFetch: true,
          traceXHR: true,
          enableUserInteractionTracing: true,
        })
      );
    } else {
      console.log('Sentry tracing not available in this version');
    }
  } catch (error) {
    console.warn('Failed to initialize Sentry tracing:', error.message);
  }
}

Sentry.init({
  dsn: "https://7b7870247500f236d810d780d3b1c885@o4512356496965632.ingest.de.sentry.io/4512356601430096",
  
  // Set tracesSampleRate to 1.0 to capture 100% of transactions for tracing.
  // We recommend adjusting this value in production
  tracesSampleRate: __DEV__ ? 1.0 : 0.1,

  // Set sample rate for profiling - this is relative to tracesSampleRate
  profilesSampleRate: __DEV__ ? 1.0 : 0.1,

  // If `true`, Sentry will try to print out useful debugging information if something goes wrong with sending the event. Set it to `false` in production
  debug: __DEV__,

  environment: __DEV__ ? "development" : "production",

  // Enables native crash reporting (only for native platforms)
  enableNative: Platform.OS !== 'web',
  
  // Enables Auto Session Tracking
  // Set to false to disable tracking
  enableAutoSessionTracking: true,
  
  // Session tracking interval in ms
  sessionTrackingIntervalMillis: 30000,

  // Enable capture of console logs
  integrations,
});

export default Sentry;
