import { Tabs } from 'expo-router';
import { Search, Heart, MessageCircle, User } from 'lucide-react-native'; // Mocking icons for standard RN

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
          tabBarIcon: ({ color }: { color: string }) => <Search color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="trips"
        options={{
          title: 'Trips',
          tabBarIcon: ({ color }: { color: string }) => <Heart color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: 'Inbox',
          tabBarIcon: ({ color }: { color: string }) => <MessageCircle color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }: { color: string }) => <User color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
