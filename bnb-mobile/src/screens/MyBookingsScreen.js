/**
 * MyBookingsScreen - User's booking history
 * Refactored for stability
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import { Calendar, MapPin, DollarSign, Clock } from 'lucide-react-native';

// =============================================================================
// THEME CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: '#EB5E28',
  dark: '#252422',
  glass: '#403D39',
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
};

const spacing = { 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 };
const borderRadius = { lg: 16, xl: 24 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20 },
  fontWeight: { medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// NOTES
// =============================================================================
// This screen uses mock data for demonstration
// Booking service integration can be added when backend is connected
// =============================================================================
// MOCK DATA
// =============================================================================
const mockBookings = [
  {
    id: 1,
    room: { name: 'Luxury Beach Villa', location: 'Malibu, CA', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400' },
    check_in: '2024-02-15',
    check_out: '2024-02-20',
    total_price: 1750,
    status: 'confirmed',
  },
  {
    id: 2,
    room: { name: 'Mountain Retreat', location: 'Aspen, CO', image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=400' },
    check_in: '2024-03-01',
    check_out: '2024-03-05',
    total_price: 1100,
    status: 'pending',
  },
];

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function MyBookingsScreen({ navigation }) {
  const [bookings, setBookings] = useState(mockBookings);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      // Use mock data for now - booking service integration can be added later
      setBookings(mockBookings);
    } catch (err) {
      console.error('Fetch bookings error:', err);
      setBookings(mockBookings);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookings();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed': return COLORS.success;
      case 'pending': return COLORS.warning;
      case 'cancelled': return COLORS.error;
      default: return COLORS.silver;
    }
  };

  const renderBookingItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.bookingCard}
      onPress={() => navigation?.navigate('RoomDetails', { id: item.id })}
      activeOpacity={0.9}
    >
      <Image 
        source={{ uri: item.room?.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400' }}
        style={styles.bookingImage}
        alt={`${item.room?.name || 'Property'} in ${item.room?.location || 'Location'}`}
        accessibilityLabel={`${item.room?.name || 'Property'} in ${item.room?.location || 'Location'}`}
      />
      <View style={styles.bookingContent}>
        <Text style={styles.bookingTitle}>{item.room?.name || 'Property'}</Text>
        <View style={styles.bookingLocation}>
          <MapPin size={12} color={COLORS.silver} />
          <Text style={styles.bookingLocationText}>{item.room?.location || 'Location'}</Text>
        </View>
        <View style={styles.bookingDates}>
          <Calendar size={12} color={COLORS.accent} />
          <Text style={styles.bookingDatesText}>
            {item.check_in} → {item.check_out}
          </Text>
        </View>
        <View style={styles.bookingFooter}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
          <Text style={styles.bookingPrice}>${item.total_price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <Text style={styles.headerSubtitle}>{bookings.length} reservations</Text>
      </View>

      {bookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Calendar size={64} color={COLORS.silver} />
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptySubtitle}>Start exploring and book your first stay!</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          renderItem={renderBookingItem}
          keyExtractor={(item) => item.id?.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
            />
          }
        />
      )}
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  header: { padding: spacing[6], paddingTop: 60, backgroundColor: COLORS.dark },
  headerTitle: { color: COLORS.cream, fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold },
  headerSubtitle: { color: COLORS.silver, fontSize: typography.fontSize.sm, marginTop: 4 },
  listContent: { padding: spacing[4], paddingBottom: 100 },
  bookingCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    marginBottom: spacing[4],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  bookingImage: { width: '100%', height: 150 },
  bookingContent: { padding: spacing[4] },
  bookingTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginBottom: 4 },
  bookingLocation: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  bookingLocationText: { color: COLORS.silver, fontSize: typography.fontSize.xs, marginLeft: 4 },
  bookingDates: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  bookingDatesText: { color: COLORS.silver, fontSize: typography.fontSize.sm, marginLeft: 4 },
  bookingFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  statusText: { color: COLORS.cream, fontSize: typography.fontSize.xs, fontWeight: typography.fontWeight.semibold, textTransform: 'capitalize' },
  bookingPrice: { color: COLORS.accent, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginTop: 20, marginBottom: 8 },
  emptySubtitle: { color: COLORS.silver, fontSize: typography.fontSize.sm, textAlign: 'center' },
});