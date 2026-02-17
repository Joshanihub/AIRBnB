import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Home, Search, User, Calendar, Compass, LayoutDashboard, Users, Hotel } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import LottieView from 'lottie-react-native';
import { AuthProvider, useAuth } from './src/hooks/useAuth';
import { TranslationProvider } from './src/hooks/useTranslation';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import ExploreScreen from './src/screens/ExploreScreen.js';
import ExperiencesScreen from './src/screens/ExperiencesScreen';
import ExperienceDetailsScreen from './src/screens/ExperienceDetailsScreen';
import RoomDetailsScreen from './src/screens/RoomDetailsScreen';
import AddRoomScreen from './src/screens/AddRoomScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import MyBookingsScreen from './src/screens/MyBookingsScreen';
import SecurityCenterScreen from './src/screens/SecurityCenterScreen';
import AdminAssetsScreen from './src/screens/AdminAssetsScreen';
import UserManagementScreen from './src/screens/UserManagementScreen';
import SubscriptionScreen from './src/screens/SubscriptionScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import ReviewsScreen from './src/screens/ReviewsScreen';

import { COLORS } from './src/theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// --- CLIENT NAVIGATION ---
function ClientTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Home') return <Home color={color} size={size} />;
          if (route.name === 'Explore') return <Search color={color} size={size} />;
          if (route.name === 'Adventures') return <Compass color={color} size={size} />;
          if (route.name === 'Bookings') return <Calendar color={color} size={size} />;
          if (route.name === 'Profile') return <User color={color} size={size} />;
        },
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.silver + '80',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Explore" component={ExploreStack} />
      <Tab.Screen name="Adventures" component={AdventuresStack} />
      <Tab.Screen name="Bookings" component={MyBookingsScreen} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
}

// --- HOST NAVIGATION ---
function HostTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'My Rooms') return <Hotel color={color} size={size} />;
          if (route.name === 'Bookings') return <Calendar color={color} size={size} />;
          if (route.name === 'Profile') return <User color={color} size={size} />;
        },
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.silver + '80',
        headerShown: false,
      })}
    >
      <Tab.Screen name="My Rooms" component={AdminAssetsScreen} />
      <Tab.Screen name="Bookings" component={MyBookingsScreen} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
}

// --- SUPER ADMIN NAVIGATION ---
function SuperAdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Overview') return <LayoutDashboard color={color} size={size} />;
          if (route.name === 'Users') return <Users color={color} size={size} />;
          if (route.name === 'Rooms') return <Hotel color={color} size={size} />;
          if (route.name === 'Profile') return <User color={color} size={size} />;
        },
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.silver + '80',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Overview" component={AdminAssetsScreen} />
      <Tab.Screen name="Users" component={UserManagementScreen} />
      <Tab.Screen name="Rooms" component={AdminAssetsScreen} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.dark, borderBottomWidth: 0, elevation: 0 },
        headerTintColor: COLORS.cream,
        headerTitleStyle: { fontWeight: 'bold' },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="Landing" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="RoomDetails" component={RoomDetailsScreen} options={{ title: '' }} />
      <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} options={{ title: '' }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: '' }} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

function ExploreStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.dark, borderBottomWidth: 0, elevation: 0 },
        headerTintColor: COLORS.cream,
        headerTitleStyle: { fontWeight: 'bold' },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="Search" component={ExploreScreen} options={{ headerShown: false }} />
      <Stack.Screen name="RoomDetails" component={RoomDetailsScreen} options={{ title: '' }} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: '' }} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

function AdventuresStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.dark, borderBottomWidth: 0, elevation: 0 },
        headerTintColor: COLORS.cream,
        headerTitleStyle: { fontWeight: 'bold' },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="Hub" component={ExperiencesScreen} options={{ headerShown: false }} />
      <Stack.Screen name="ExperienceDetails" component={ExperienceDetailsScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="UserAccount" component={ProfileScreen} />
      <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
      <Stack.Screen name="SecurityCenter" component={SecurityCenterScreen} />
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <Stack.Screen name="AddRoom" component={AddRoomScreen} />
    </Stack.Navigator>
  );
}

const NavigationRoot = () => {
  const { user, token, loading, isSuperAdmin, isHost, isClient } = useAuth();
  const [isSplashFinished, setIsSplashFinished] = useState(false);

  if (loading || !isSplashFinished) {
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
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {token && user ? (
          <>
            {isSuperAdmin && <Stack.Screen name="AdminRoot" component={SuperAdminTabs} />}
            {isHost && <Stack.Screen name="HostRoot" component={HostTabs} />}
            {isClient && <Stack.Screen name="ClientRoot" component={ClientTabs} />}

            {/* Fallback for safety */}
            {!isSuperAdmin && !isHost && !isClient && (
               <Stack.Screen name="DefaultRoot" component={ClientTabs} />
            )}
          </>
        ) : (
          <>
            {/* Guest access - show main app by default */}
            <Stack.Screen name="GuestRoot" component={ClientTabs} />
            
            {/* Auth screens for when authentication is needed */}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <TranslationProvider>
        <NavigationRoot />
      </TranslationProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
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
  tabBar: {
    backgroundColor: COLORS.dark,
    borderTopWidth: 1,
    borderTopColor: 'rgba(204, 197, 185, 0.1)',
    paddingTop: 5,
    height: 60,
  }
});
