import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image 
} from 'react-native';
import { 
  User, 
  Settings, 
  CreditCard, 
  Bell, 
  LogOut, 
  ChevronRight,
  ShieldCheck,
  Calendar
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';

export default function ProfileScreen({ navigation }) {
  // Mock user data - would be from your Auth context
  const user = {
    name: 'Josh Admin',
    phone: '+254 712 345 678',
    role: 'admin',
    business: 'Coastal Retreats'
  };

  const menuItems = [
    { name: 'My Bookings', icon: Calendar, color: COLORS.cream },
    { name: 'Payment Methods', icon: CreditCard, color: COLORS.cream },
    { name: 'Notifications', icon: Bell, color: COLORS.cream },
    { name: 'Account Settings', icon: Settings, color: COLORS.cream },
  ];

  return (
    <View>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.profileInfo}>
            <View style={styles.avatarContainer}>
              <Image
                source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80' }}
                style={styles.avatar}
              />
              {user.role === 'admin' && (
                <View style={styles.adminBadge}>
                  <ShieldCheck color={COLORS.cream} size={12} />
                </View>
              )}
            </View>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userPhone}>{user.phone}</Text>

            {user.role === 'admin' && (
              <TouchableOpacity style={styles.businessBadge}>
                <Text style={styles.businessText}>{user.business} Console</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.glassPanel}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.menuItem,
                  index === menuItems.length - 1 ? { borderBottomWidth: 0 } : {}
                ]}
              >
                <View style={styles.menuLeft}>
                  <View style={styles.iconBox}>
                    <item.icon color={COLORS.accent} size={20} />
                  </View>
                  <Text style={styles.menuText}>{item.name}</Text>
                </View>
                <ChevronRight color={COLORS.silver + '40'} size={20} />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => navigation.replace('Login')}
          >
            <LogOut color="#f87171" size={20} />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: 100, paddingBottom: 40, alignItems: 'center' },
  profileInfo: { alignItems: 'center' },
  avatarContainer: { position: 'relative', marginBottom: 20 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 4, borderColor: 'rgba(255,255,255,0.05)' },
  adminBadge: { position: 'absolute', bottom: 5, right: 5, backgroundColor: COLORS.accent, width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: COLORS.dark },
  userName: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold', letterSpacing: -1 },
  userPhone: { color: COLORS.silver, fontSize: 14, opacity: 0.6, marginTop: 4 },
  businessBadge: { marginTop: 16, backgroundColor: 'rgba(235, 94, 40, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, borderWidth: 1, borderColor: 'rgba(235, 94, 40, 0.2)' },
  businessText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  content: { padding: 24, paddingBottom: 100 },
  glassPanel: { backgroundColor: COLORS.glass, borderRadius: 32, padding: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconBox: { width: 44, height: 44, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  menuText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  logoutBtn: { marginTop: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 20, borderRadius: 24, backgroundColor: 'rgba(248, 113, 113, 0.05)', borderWidth: 1, borderColor: 'rgba(248, 113, 113, 0.1)' },
  logoutText: { color: '#f87171', fontSize: 16, fontWeight: 'bold' }
});
