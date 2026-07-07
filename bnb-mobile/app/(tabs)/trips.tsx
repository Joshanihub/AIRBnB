import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { apiClient } from '../../src/api/client';
import { ListItemSkeleton } from '../../src/components/ui/Skeleton';

interface Booking {
  id: string;
  status: string;
  check_in: string;
  check_out: string;
  room?: { name: string; address?: string };
}

export default function TripsScreen() {
  const { data: bookings, isLoading, isError, error, refetch } = useQuery<Booking[]>({
    queryKey: ['my-bookings'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: Booking[]; success: boolean }>('/bookings/user');
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 2,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Trips</Text>

      {isLoading && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {[0, 1, 2, 3].map((item) => (
            <ListItemSkeleton key={item} />
          ))}
        </ScrollView>
      )}

      {isError && (
        <View style={styles.center}>
          <Text style={styles.errorText}>Couldn't load your trips</Text>
          <Text style={styles.errorDetail}>{(error as Error)?.message}</Text>
          <Pressable onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {!isLoading && !isError && (!bookings || bookings.length === 0) && (
        <View style={styles.center}>
          <Text style={styles.subtitle}>No trips booked... yet!</Text>
          <Link href="/rooms" style={styles.cta}>
            <Text style={styles.ctaText}>Explore stays</Text>
          </Link>
        </View>
      )}

      {bookings && bookings.length > 0 && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {bookings.map((b) => (
            <Link key={b.id} href={`/my-bookings/${b.id}`} style={styles.card}>
              <View style={styles.cardInner}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {b.room?.name ?? 'Booking'}
                </Text>
                <Text style={styles.cardSub}>
                  {b.check_in} → {b.check_out}
                </Text>
                <View style={[styles.badge, b.status === 'confirmed' ? styles.badgeGreen : styles.badgeGray]}>
                  <Text style={styles.badgeText}>{b.status}</Text>
                </View>
              </View>
            </Link>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 20 },
  subtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  errorText: { fontSize: 16, fontWeight: '600', color: '#EF4444' },
  errorDetail: { fontSize: 13, color: '#9CA3AF', textAlign: 'center' },
  retryBtn: { backgroundColor: '#FF5A1F', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, minHeight: 44, justifyContent: 'center' },
  retryText: { color: '#fff', fontWeight: '600' },
  cta: { backgroundColor: '#FF5A1F', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, marginTop: 8 },
  ctaText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  card: { backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, boxShadow: '0px 1px 4px rgba(0, 0, 0, 0.08)', elevation: 2 },
  cardInner: { padding: 16 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1A1A2E', marginBottom: 4 },
  cardSub: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeGreen: { backgroundColor: '#D1FAE5' },
  badgeGray: { backgroundColor: '#F3F4F6' },
  badgeText: { fontSize: 12, fontWeight: '600', color: '#1A1A2E', textTransform: 'capitalize' },
});
