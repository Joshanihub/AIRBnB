import { Tabs } from 'expo-router';
import { Search, Heart, MessageCircle, User } from 'lucide-react-native';
import type { ColorValue } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{
      tabBarActiveTintColor: '#FF5A1F',
      tabBarInactiveTintColor: '#6B7280',
      headerShown: false,
      tabBarStyle: {
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
      }
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }: { color: ColorValue }) => <Search color={color as string} size={24} />,
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: 'Trips',
          tabBarIcon: ({ color }: { color: ColorValue }) => <Heart color={color as string} size={24} />,
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: 'Inbox',
          tabBarIcon: ({ color }: { color: ColorValue }) => <MessageCircle color={color as string} size={24} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }: { color: ColorValue }) => <User color={color as string} size={24} />,
        }}
      />
    </Tabs>
  );
}
