import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  TextInput
} from 'react-native';
import {
  Users,
  ShieldCheck,
  Search,
  MoreVertical,
  Trash2
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { adminAPI } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

export default function UserManagementScreen({ navigation }) {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getUsers(token, { search: searchQuery });
      setUsers(res.data || []);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Could not fetch users.');
    } finally {
      setLoading(false);
    }
  }, [token, searchQuery]);

  useFocusEffect(
    useCallback(() => {
      fetchUsers();
    }, [fetchUsers])
  );

  const handleDeleteUser = (user) => {
    if (String(user.role).toLowerCase() === 'super_admin') {
      Alert.alert('Invalid Action', 'Cannot delete a Super Admin.');
      return;
    }
    Alert.alert(
      'Delete User',
      `Are you sure you want to permanently delete ${user.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminAPI.deleteUser(user.id, token);
              Alert.alert('Success', `${user.name} has been deleted.`);
              fetchUsers(); // Refresh the list
            } catch (error) {
              Alert.alert('Error', 'Failed to delete user.');
            }
          },
        },
      ]
    );
  };

  const filteredUsers = Array.isArray(users) ? users.filter(u => {
    return u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           u.email?.toLowerCase().includes(searchQuery.toLowerCase());
  }) : [];

  const UserItem = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userIconBox}>
        {String(item.role).toLowerCase() === 'super_admin' ?
          <ShieldCheck color={COLORS.accent} size={24} /> :
          <Users color={COLORS.silver} size={24} />
        }
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userSub}>{item.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={[styles.roleText, String(item.role).toLowerCase() === 'super_admin' && { color: COLORS.accent }]}>
            {String(item.role).toUpperCase()}
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.moreBtn} onPress={() => handleDeleteUser(item)}>
        <Trash2 color={COLORS.danger} size={20} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Management</Text>
          <Text style={styles.subtitle}>{users.length} Total Users</Text>
        </View>
      </View>

      <View style={styles.searchBox}>
        <Search color={COLORS.silver} size={18} opacity={0.4} />
        <TextInput
          style={styles.searchInput}
          placeholder="Find user by name or email..."
          placeholderTextColor={COLORS.silver + '40'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <UserItem item={item} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Users color={COLORS.silver} size={40} opacity={0.1} />
              <Text style={styles.emptyText}>No users found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  subtitle: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.4 },
  searchBox: { marginHorizontal: 24, height: 55, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 20 },
  searchInput: { flex: 1, color: COLORS.cream, fontSize: 14 },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  userCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  userIconBox: { width: 50, height: 50, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  userName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  userSub: { color: COLORS.silver, fontSize: 12, opacity: 0.5, marginTop: 2 },
  roleBadge: { marginTop: 6 },
  roleText: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', opacity: 0.6 },
  moreBtn: { padding: 8, backgroundColor: 'rgba(239, 68, 68, 0.1)', borderRadius: 12 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, marginTop: 100, alignItems: 'center', gap: 16 },
  emptyText: { color: COLORS.silver, opacity: 0.4, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 }
});
