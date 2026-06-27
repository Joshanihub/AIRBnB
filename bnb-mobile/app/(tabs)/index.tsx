import { View, Text, StyleSheet, ScrollView, Pressable, ActivityIndicator, RefreshControl } from 'react-native';
import { Link } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../src/api/client';

interface Room {
  id: string;
  name: string;
  address?: string;
  price_per_night: number;
  rating?: number;
}

const CATEGORIES = ['All', 'Studios', 'Apartments', 'Villas', 'Safari', 'Beachfront'];

export default function ExploreScreen() {
  const {
    data: rooms,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery<Room[]>({
    queryKey: ['rooms', 'explore'],
    queryFn: async () => {
      const res = await apiClient.get<{ data: Room[]; success: boolean }>(
        '/rooms?limit=20&sort=rating'
      );
      return res.data.data ?? [];
    },
    staleTime: 1000 * 60 * 5,
  });

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find your next stay in Kenya</Text>

      {/* Category filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
        {CATEGORIES.map((cat) => (
          <Pressable key={cat} style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{cat}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Error state */}
      {isError && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Failed to load listings</Text>
          <Text style={styles.errorDetail}>{(error as Error)?.message}</Text>
          <Pressable onPress={() => refetch()} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      )}

      {/* Loading state */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF5A1F" />
          <Text style={styles.loadingText}>Finding great stays...</Text>
        </View>
      )}

      {/* Empty state */}
      {!isLoading && !isError && rooms.length === 0 && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No listings available right now</Text>
          <Text style={styles.emptyDetail}>Check back soon for new properties</Text>
        </View>
      )}

      {/* Room list */}
      {rooms.length > 0 && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#FF5A1F" />
          }
        >
          {rooms.map((room) => (
            <Link key={room.id} href={`/rooms/${room.id}`} style={styles.card}>
              <View style={styles.imagePlaceholder} />
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={1}>{room.name}</Text>
                <Text style={styles.cardLocation} numberOfLines={1}>
                  {room.address ?? 'Nairobi, Kenya'}
                </Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.cardPrice}>
                    KES {room.price_per_night.toLocaleString()} / night
                  </Text>
                  {room.rating && (
                    <Text style={styles.cardRating}>⭐ {room.rating.toFixed(1)}</Text>
                  )}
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
  categories: { flexDirection: 'row', marginBottom: 20, maxHeight: 44 },
  categoryBadge: { paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#FFFFFF', borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: '#E5E7EB', minHeight: 44, justifyContent: 'center' },
  categoryText: { color: '#6B7280', fontWeight: '500' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  imagePlaceholder: { height: 200, backgroundColor: '#E5E7EB' },
  cardContent: { padding: 16 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 4 },
  cardLocation: { fontSize: 14, color: '#6B7280', marginBottom: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#1A1A2E' },
  cardRating: { fontSize: 13, color: '#6B7280' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  loadingText: { marginTop: 12, color: '#6B7280', fontSize: 15 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  errorText: { fontSize: 16, fontWeight: '600', color: '#EF4444', marginBottom: 4 },
  errorDetail: { fontSize: 13, color: '#9CA3AF', marginBottom: 16, textAlign: 'center' },
  retryButton: { paddingHorizontal: 24, paddingVertical: 10, backgroundColor: '#FF5A1F', borderRadius: 12, minHeight: 44, justifyContent: 'center' },
  retryText: { color: '#FFFFFF', fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', color: '#1A1A2E', marginBottom: 4 },
  emptyDetail: { fontSize: 13, color: '#9CA3AF' },
});
