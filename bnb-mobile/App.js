/**
 * BNB Mobile App - Complete Entry Point with Phase 2 Features
 * Fixed for proper rendering on all platforms (Web, iOS, Android)
 * Integrated with advanced Phase 2 features
 */

// Initialize Sentry first, before any other imports
import './sentry.config';

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, LogBox, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Home, Search, User, Calendar, Heart, Compass } from 'lucide-react-native';
import LottieView from 'lottie-react-native';

// Import Phase 2 Providers
import { NotificationProvider } from './src/services/notifications/SimpleNotifications';
import { BiometricProvider } from './src/services/auth/BiometricAuth';
import { AnalyticsProvider } from './src/services/analytics/AnalyticsEngine';
import { ARVRProvider } from './src/components/arvr/ARVRFeatures';
import { OfflineProvider } from './src/services/offline/OfflineManager';
import { SearchProvider } from './src/services/search/AISearchEngine';
import { TranslationProvider } from './src/hooks/useTranslation';
import { ThemeProvider } from './src/theme/useTheme';

// Import Phase 3 AI Providers
import { AIProvider } from './src/services/ai/AIEngine';
import { ChatbotProvider } from './src/services/ai/ChatbotAI';
import { AIPropertyProvider } from './src/services/ai/AIPropertyManagement';
import { MLPersonalizationProvider } from './src/services/ai/MLPersonalization';

// Ignore specific warnings that are not critical
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Cannot update a component from inside the render function',
]);

// =============================================================================
// THEME & CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: '#EB5E28',
  dark: '#252422',
  glass: '#403D39',
  primary: '#F97316',
  success: '#22C55E',
  error: '#EF4444',
};

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// =============================================================================
// ERROR BOUNDARY
// =============================================================================
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorMessage}>
            {this.state.error?.message || 'An unexpected error occurred'}
          </Text>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

// =============================================================================
// PLACEHOLDER SCREENS (Fallbacks)
// =============================================================================
const createPlaceholder = (name) => {
  return function PlaceholderScreen() {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.placeholderContent}>
          <Text style={styles.title}>{name}</Text>
          <Text style={styles.subtitle}>Screen Loaded Successfully</Text>
        </View>
      </SafeAreaView>
    );
  };
};

// =============================================================================
// MAIN APP COMPONENT WITH PHASE 2 PROVIDERS
// =============================================================================
function AppContent() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor={COLORS.dark} />
        <ThemeProvider>
          <TranslationProvider>
            <AnalyticsProvider>
              <OfflineProvider>
                <SearchProvider>
                  <NotificationProvider>
                    <BiometricProvider>
                      <ARVRProvider>
                        <NavigationContainer>
                          <RootNavigator />
                        </NavigationContainer>
                      </ARVRProvider>
                    </BiometricProvider>
                  </NotificationProvider>
                </SearchProvider>
              </OfflineProvider>
            </AnalyticsProvider>
          </TranslationProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// =============================================================================
// IMPORT SCREENS (Static imports)
// =============================================================================
import EnhancedHomeScreen from './src/screens/EnhancedHomeScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import MyBookingsScreen from './src/screens/MyBookingsScreen';
import SavedScreen from './src/screens/SavedScreen';
import ExperiencesScreen from './src/screens/ExperiencesScreen';
import RoomDetailsScreen from './src/screens/RoomDetailsScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import ExperienceDetailsScreen from './src/screens/ExperienceDetailsScreen';
import ExperienceBookingScreen from './src/screens/ExperienceBookingScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import SecurityCenterScreen from './src/screens/SecurityCenterScreen';
import TwoFactorScreen from './src/screens/TwoFactorScreen';
import PaymentStatusScreen from './src/screens/PaymentStatusScreen';
import BookingDetailsScreen from './src/screens/BookingDetailsScreen';
import HostDashboardScreen from './src/screens/HostDashboardScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import PricingScreen from './src/screens/PricingScreen';
import EarningsScreen from './src/screens/EarningsScreen';
import AddRoomScreen from './src/screens/AddRoomScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import ReviewsScreen from './src/screens/ReviewsScreen';
import ChatScreen from './src/screens/ChatScreen';
import UserManagementScreen from './src/screens/UserManagementScreen';
import AdminAssetsScreen from './src/screens/AdminAssetsScreen';

// =============================================================================
// IMPORT PROVIDERS
// =============================================================================
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from './src/lib/supabase';

let AuthProvider = null;
let useAuth = null;

try {
  const authModule = require('./src/hooks/useAuth');
  AuthProvider = authModule.AuthProvider;
  useAuth = authModule.useAuth;
} catch (e) {
  console.log('AuthProvider not available:', e.message);
}

// =============================================================================
// STACK NAVIGATORS (for each tab)
// =============================================================================
function HomeStackScreen() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="HomeMain" component={EnhancedHomeScreen} />
      <Stack.Screen name="Explore" component={ExploreScreen} />
       <Stack.Screen name="RoomDetails" component={RoomDetailsScreen} />
       <Stack.Screen name="Checkout" component={CheckoutScreen} />
       <Stack.Screen name="PaymentStatus" component={PaymentStatusScreen} />
      <Stack.Screen name="HostDashboard" component={HostDashboardScreen} />
      <Stack.Screen name="Calendar" component={CalendarScreen} />
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
      <Stack.Screen name="AddRoom" component={AddRoomScreen} />
       <Stack.Screen name="TwoFactor" component={TwoFactorScreen} />
       <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} />
       <Stack.Screen name="ExperienceBooking" component={ExperienceBookingScreen} />
     </Stack.Navigator>
   );
}

function ExploreStackScreen() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="ExploreMain" component={ExploreScreen} />
      <Stack.Screen name="RoomDetails" component={RoomDetailsScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} />
      <Stack.Screen name="ExperienceBooking" component={ExperienceBookingScreen} />
    </Stack.Navigator>
  );
}

function BookingsStackScreen() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="BookingsMain" component={MyBookingsScreen} />
      <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} />
      <Stack.Screen name="PaymentStatus" component={PaymentStatusScreen} />
    </Stack.Navigator>
  );
}

function SavedStackScreen() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="SavedMain" component={SavedScreen} />
      <Stack.Screen name="RoomDetails" component={RoomDetailsScreen} />
      <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} />
      <Stack.Screen name="ExperienceBooking" component={ExperienceBookingScreen} />
    </Stack.Navigator>
  );
}

function ExperiencesStackScreen() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="ExperiencesMain" component={ExperiencesScreen} />
      <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} />
      <Stack.Screen name="ExperienceBooking" component={ExperienceBookingScreen} />
    </Stack.Navigator>
  );
}

function ProfileStackScreen() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
       {SecurityCenterScreen && (
         <Stack.Screen name="SecurityCenter" component={SecurityCenterScreen} />
       )}
      <Stack.Screen name="HostDashboard" component={HostDashboardScreen} />
      <Stack.Screen name="Calendar" component={CalendarScreen} />
      <Stack.Screen name="Pricing" component={PricingScreen} />
      <Stack.Screen name="Earnings" component={EarningsScreen} />
      <Stack.Screen name="AddRoom" component={AddRoomScreen} />
     </Stack.Navigator>
   );
 }

// =============================================================================
// TAB NAVIGATOR
// =============================================================================
function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const iconColor = focused ? COLORS.accent : color;
          const iconSize = focused ? size + 2 : size;
          
          switch (route.name) {
            case 'Home':
              return <Home color={iconColor} size={iconSize} />;
            case 'Explore':
              return <Search color={iconColor} size={iconSize} />;
            case 'Experiences':
              return <Compass color={iconColor} size={iconSize} />;
            case 'Bookings':
              return <Calendar color={iconColor} size={iconSize} />;
            case 'Saved':
              return <Heart color={iconColor} size={iconSize} />;
            case 'Profile':
              return <User color={iconColor} size={iconSize} />;
            default:
              return null;
          }
        },
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.silver,
        headerShown: false,
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.tabBarLabel,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStackScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen 
        name="Explore" 
        component={ExploreStackScreen}
        options={{ tabBarLabel: 'Explore' }}
      />
      <Tab.Screen 
        name="Experiences" 
        component={ExperiencesStackScreen}
        options={{ tabBarLabel: 'Adventures' }}
      />
      <Tab.Screen 
        name="Bookings" 
        component={BookingsStackScreen}
        options={{ tabBarLabel: 'Bookings' }}
      />
      <Tab.Screen 
        name="Saved" 
        component={SavedStackScreen}
        options={{ tabBarLabel: 'Saved' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStackScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

// =============================================================================
// AUTH STACK (Login/Register flow)
// =============================================================================
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

// =============================================================================
// SPLASH STATE
// =============================================================================
function RootNavigator() {
  const [isLoading, setIsLoading] = React.useState(true);
  const [user, setUser] = React.useState(null);
  const [isSplashFinished, setIsSplashFinished] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);

  React.useEffect(() => {
    // Simulate initial load / check for stored auth
    const bootstrapAsync = async () => {
      try {
        const { data } = supabase ? await supabase.auth.getSession() : { data: { session: null } };
        const userData = await AsyncStorage.getItem('user');
        const onboardingSeen = await AsyncStorage.getItem('hasSeenOnboarding');

        if (data.session?.access_token && userData) {
          setUser(JSON.parse(userData));
        }
        if (onboardingSeen === 'true') {
          setHasSeenOnboarding(true);
        }
      } catch (e) {
        console.log('Error restoring auth state:', e);
      }

      setIsLoading(false);
    };

    bootstrapAsync();
  }, []);

  if (isLoading || !isSplashFinished) {
    return (
      <View style={styles.splashContainer}>
        {!isSplashFinished ? (
          <LottieView
            source={require('./assets/animation.json')}
            autoPlay
            loop={false}
            onAnimationFinish={() => setIsSplashFinished(true)}
            style={styles.lottie}
          />
        ) : (
          <ActivityIndicator size="large" color={COLORS.accent} />
        )}
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.dark },
        cardOverlayEnabled: true,
        gestureEnabled: true,
      }}
    >
      {!hasSeenOnboarding ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      ) : null}
      <Stack.Screen name="MainApp" component={TabNavigator} />
      <Stack.Screen 
        name="Auth" 
        component={AuthStack}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="UserManagement" component={UserManagementScreen} />
      <Stack.Screen name="AdminAssets" component={AdminAssetsScreen} />
    </Stack.Navigator>
  );
}

// =============================================================================
// MAIN APP COMPONENT
// =============================================================================
function BaseAppContent() {
  return (
    <NavigationContainer>
      <StatusBar style="light" backgroundColor={COLORS.dark} />
      <RootNavigator />
    </NavigationContainer>
  );
}

// =============================================================================
// APP ENTRY POINT
// =============================================================================
export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Simulate app initialization
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (hasError) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.errorContainer}>
          <Text style={styles.errorTitle}>App Error</Text>
          <Text style={styles.errorMessage}>
            There was an error loading the app. Please restart the application.
          </Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (isLoading) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loadingContainer}>
          <StatusBar style="light" backgroundColor={COLORS.dark} />
          <LottieView
            source={require('./assets/animation.json')}
            autoPlay
            loop
            style={styles.lottie}
          />
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading BNB...</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }
  
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={styles.gestureHandler}>
        <SafeAreaProvider>
          <ThemeProvider>
            <TranslationProvider>
              <AnalyticsProvider>
                <OfflineProvider>
                  <SearchProvider>
                    <NotificationProvider>
                      <BiometricProvider>
                        <ARVRProvider>
                          <AIProvider>
                            <ChatbotProvider>
                              <AIPropertyProvider>
                                <MLPersonalizationProvider>
                                  <BaseAppContent />
                                </MLPersonalizationProvider>
                              </AIPropertyProvider>
                            </ChatbotProvider>
                          </AIProvider>
                        </ARVRProvider>
                      </BiometricProvider>
                    </NotificationProvider>
                  </SearchProvider>
                </OfflineProvider>
              </AnalyticsProvider>
            </TranslationProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  gestureHandler: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.dark,
  },
  placeholderContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.cream,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.silver,
    textAlign: 'center',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#252422',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lottie: {
    width: 300,
    height: 300,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.dark,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.silver,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.dark,
    padding: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.error,
    marginBottom: 12,
    textAlign: 'center',
  },
  errorMessage: {
    fontSize: 14,
    color: COLORS.silver,
    textAlign: 'center',
  },
  tabBar: {
    backgroundColor: COLORS.dark,
    borderTopWidth: 1,
    borderTopColor: 'rgba(204, 197, 185, 0.1)',
    paddingTop: 8,
    height: 65,
    paddingBottom: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
});
