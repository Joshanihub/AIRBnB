import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Home, Search, PlusCircle, User, MapPin, Calendar, Compass } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/hooks/useAuth';

// Screens
import HomeScreen from './src/screens/HomeScreen';
import ExploreScreen from './src/screens/ExploreScreen';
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

import { COLORS } from './src/theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function MainTabs() {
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
        tabBarStyle: {
          backgroundColor: COLORS.dark,
          borderTopWidth: 1,
          borderTopColor: 'rgba(204, 197, 185, 0.1)',
          paddingTop: 5,
          height: 60,
        },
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
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
