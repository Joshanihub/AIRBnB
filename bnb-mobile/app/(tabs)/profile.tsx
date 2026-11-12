import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { Link, router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../src/api/client';
import { ProfileSkeleton } from '../../src/components/ui/Skeleton';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  bio?: string;
  phone?: string;
  avatar_url?: string;
}

export default function ProfileScreen() {
  const queryClient = useQueryClient();

  const { data: profile, isLoading, isError, error, refetch, isRefetching } = useQuery<UserProfile>({
    queryKey: ['profile'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: UserProfile; success: boolean }>('/users/profile');
      return res.data.data;
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout');
      await AsyncStorage.multiRemove(['bnb_token', 'user', 'bnb_refresh_token']);
    },
    onSuccess: () => {
      queryClient.clear();
      router.replace('/auth');
    },
  });

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ProfileSkeleton />
      </View>
    );
  }

  if (isError || !profile) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Couldn't load your profile</Text>
        <Text style={styles.errorDetail}>{(error as Error)?.message}</Text>
        <Pressable onPress={() => refetch()} style={styles.retryBtn}>
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
        <Link href="/auth" style={styles.loginBtn}>
          <Text style={styles.loginText}>Log In or Sign Up</Text>
        </Link>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor="#FF5A1F" />}
    >
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{profile.name?.[0]?.toUpperCase() ?? '?'}</Text>
        </View>
        <Text style={styles.name}>{profile.name}</Text>
        <Text style={styles.email}>{profile.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{profile.role}</Text>
        </View>
      </View>

      {/* Stats */}
      {profile.bio && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bio}>{profile.bio}</Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.section}>
        <Link href="/profile" style={styles.actionBtn}>
          <Text style={styles.actionText}>Edit Profile</Text>
        </Link>
        <Link href="/my-bookings" style={[styles.actionBtn, styles.actionBtnSecondary]}>
          <Text style={[styles.actionText, styles.actionTextSecondary]}>My Bookings</Text>
        </Link>
        <Pressable
          onPress={() => logoutMutation.mutate()}
          style={[styles.actionBtn, styles.logoutBtn]}
          disabled={logoutMutation.isPending}
        >
          <Text style={styles.logoutText}>
            {logoutMutation.isPending ? 'Signing out...' : 'Sign Out'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  center: { justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  avatarContainer: { alignItems: 'center', paddingTop: 60, paddingBottom: 24, paddingHorizontal: 20 },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FF5A1F', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700', color: '#1A1A2E', marginBottom: 4 },
  email: { fontSize: 14, color: '#6B7280', marginBottom: 8 },
  roleBadge: { backgroundColor: '#FFF7F5', borderWidth: 1, borderColor: '#FF5A1F', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  roleText: { color: '#FF5A1F', fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  section: { paddingHorizontal: 20, paddingBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
  bio: { fontSize: 14, color: '#6B7280', lineHeight: 22 },
  subtitle: { fontSize: 15, color: '#6B7280', marginTop: 8 },
  errorText: { fontSize: 16, fontWeight: '600', color: '#EF4444', marginBottom: 4 },
  errorDetail: { fontSize: 13, color: '#9CA3AF', marginBottom: 16 },
  retryBtn: { backgroundColor: '#FF5A1F', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, minHeight: 44, justifyContent: 'center', marginBottom: 10 },
  retryText: { color: '#fff', fontWeight: '600' },
  loginBtn: { backgroundColor: '#1A1A2E', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
  loginText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  actionBtn: { backgroundColor: '#FF5A1F', padding: 16, borderRadius: 14, alignItems: 'center', marginBottom: 10, minHeight: 52, justifyContent: 'center' },
  actionBtnSecondary: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#E5E7EB' },
  actionText: { color: '#fff', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  actionTextSecondary: { color: '#1A1A2E' },
  logoutBtn: { backgroundColor: '#FEF2F2', borderWidth: 1, borderColor: '#FECACA' },
  logoutText: { color: '#EF4444', fontWeight: '600', fontSize: 16 },
});
