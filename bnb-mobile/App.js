import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Home, Search, PlusCircle, User, MapPin } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';

// Screens (To be created)
import HomeScreen from './src/screens/HomeScreen';
import RoomDetailsScreen from './src/screens/RoomDetailsScreen';
import AddRoomScreen from './src/screens/AddRoomScreen';
import ProfileScreen from './src/screens/ProfileScreen';

import { COLORS } from './src/theme/colors';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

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
      <Stack.Screen name="Explore" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="RoomDetails" component={RoomDetailsScreen} options={{ title: '' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, size }) => {
            if (route.name === 'Home') return <Home color={color} size={size} />;
            if (route.name === 'Near Me') return <MapPin color={color} size={size} />;
            if (route.name === 'Host') return <PlusCircle color={color} size={size} />;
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
        <Tab.Screen name="Host" component={AddRoomScreen} options={{ title: 'Add BnB' }} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
