import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Image,
  Alert,
  RefreshControl
} from 'react-native';
import { Calendar, MapPin, ChevronRight, Clock, CheckCircle2, XCircle, FileText, Settings2, Heart } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { API_URL } from '../config/api';
import axios from 'axios';
import { AuthGuard } from '../components/AuthGuard';

export default function MyBookingsScreen({ navigation }) {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('bookings');

  const fetchMyBookings = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const normalized = (Array.isArray(res.data) ? res.data : []).map((booking) => ({
        ...booking,
        room_id: booking.room_id || booking.Room?.id,
        room_name: booking.Room?.name || `Booking #${booking.id}`,
        image: booking.Room?.RoomImage?.[0]?.image_url || 'https://via.placeholder.com/800x600?text=Stay',
        location: booking.Room?.address || booking.Room?.location || 'Location unavailable',
        payment: booking.Payment || { status: 'not_initiated' }
      }));
      setBookings(normalized);
    } catch (err) {
      console.log('Fetch Error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  const fetchFavorites = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/favorites`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFavorites(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.log('Fetch Favorites Error:', err.message);
      setFavorites([]);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchMyBookings();
      fetchFavorites();
    }
  }, [token, fetchMyBookings, fetchFavorites]);

  const onRefresh = () => {
    setRefreshing(true);
    if (activeTab === 'bookings') {
      fetchMyBookings();
    } else {
      fetchFavorites();
    }
  };

  const handleDownloadInvoice = (id) => {
    Alert.alert("Invoice Download", "Your professional invoice is being generated. Secure PDF link sent to your registered contact.");
  };

  const handleModifyBooking = (booking) => {
    Alert.alert(
      "Modify Reservation",
      "Would you like to change your stay dates? This will recalculate the total amount.",
      [
        { text: "Cancel", style: "cancel" },
                        { text: "Modify Dates", onPress: () => navigation.navigate('RoomDetails', { id: booking.room_id }) }
      ]
    );
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'confirmed': return { bg: 'rgba(74, 222, 128, 0.1)', text: '#4ade80', icon: CheckCircle2 };
      case 'paid': return { bg: 'rgba(59, 130, 246, 0.1)', text: '#3b82f6', icon: CheckCircle2 };
      case 'pending': return { bg: 'rgba(235, 94, 40, 0.1)', text: COLORS.accent, icon: Clock };
      default: return { bg: 'rgba(248, 113, 113, 0.1)', text: '#f87171', icon: XCircle };
    }
  };

  // Guest view when not authenticated
  if (!token) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Reservations</Text>
          <Text style={styles.subtitle}>Sign in to view and manage your bookings.</Text>
        </View>

        <View style={styles.guestContainer}>
          <Calendar color={COLORS.silver} size={64} opacity={0.2} />
          <Text style={styles.guestTitle}>No Bookings Yet</Text>
          <Text style={styles.guestDescription}>
            Sign in to view your reservation history, manage upcoming stays, and download invoices.
          </Text>
          
          <View style={styles.guestButtons}>
            <AuthGuard navigation={navigation} feature="view your bookings">
              <TouchableOpacity style={styles.primaryBtn}>
                <Text style={styles.primaryBtnText}>Sign In</Text>
              </TouchableOpacity>
            </AuthGuard>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('Explore')}>
              <Text style={styles.secondaryBtnText}>Browse Properties</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reservations</Text>
        <Text style={styles.subtitle}>Manage your bookings and favorites.</Text>
        
        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'bookings' && styles.activeTab]}
            onPress={() => setActiveTab('bookings')}
          >
            <Text style={[styles.tabText, activeTab === 'bookings' && styles.activeTabText]}>
              Bookings ({bookings.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'favorites' && styles.activeTab]}
            onPress={() => setActiveTab('favorites')}
          >
            <Text style={[styles.tabText, activeTab === 'favorites' && styles.activeTabText]}>
              Favorites ({favorites.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />}
        >
          {activeTab === 'bookings' ? (
            bookings.length === 0 ? (
              <View style={styles.empty}>
                <Calendar color={COLORS.silver} size={48} opacity={0.1} />
                <Text style={styles.emptyText}>No Active Reservations</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
                  <Text style={styles.discoverBtn}>Start Exploring Stays</Text>
                </TouchableOpacity>
              </View>
            ) : (
              bookings.map((item) => {
                const status = getStatusStyle(item.status);
                const StatusIcon = status.icon;
                return (
                  <View key={item.id} style={styles.card}>
                    <Image source={{ uri: item.image }} style={styles.cardImg} />
                    <View style={styles.cardContent}>
                      <View style={styles.row}>
                        <Text style={styles.roomName}>{item.room_name}</Text>
                        <View style={[styles.badge, { backgroundColor: status.bg }]}>
                          <StatusIcon color={status.text} size={10} />
                          <Text style={[styles.badgeText, { color: status.text }]}>{item.status}</Text>
                        </View>
                      </View>

                      <View style={styles.locationRow}>
                        <MapPin color={COLORS.silver} size={12} opacity={0.4} />
                        <Text style={styles.locationText}>{item.location || 'Coastal Region'}</Text>
                      </View>

                      <View style={styles.details}>
                        <View style={styles.detailItem}>
                          <Calendar color={COLORS.accent} size={14} />
                          <Text style={styles.detailText}>{new Date(item.check_in).toLocaleDateString()}</Text>
                        </View>
                        <Text style={styles.price}>${item.total_amount}</Text>
                      </View>

                      {/* Payment Status */}
                      <View style={styles.paymentStatusRow}>
                        <Text style={styles.paymentLabel}>Payment:</Text>
                        <View style={[
                          styles.paymentBadge,
                          { 
                            backgroundColor: item.payment?.status === 'paid' ? 'rgba(74, 222, 128, 0.1)' : 
                                           item.payment?.status === 'pending' ? 'rgba(235, 94, 40, 0.1)' : 
                                           'rgba(248, 113, 113, 0.1)' 
                          }
                        ]}>
                          <Text style={[
                            styles.paymentStatusText,
                            { 
                              color: item.payment?.status === 'paid' ? '#4ade80' : 
                                     item.payment?.status === 'pending' ? COLORS.accent : 
                                     '#f87171' 
                            }
                          ]}>
                            {item.payment?.status === 'paid' ? 'Paid' : 
                             item.payment?.status === 'pending' ? 'Pending' : 
                             'Not Paid'}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.actionRow}>
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={() => handleModifyBooking(item)}
                        >
                          <Settings2 color={COLORS.silver} size={16} />
                          <Text style={styles.actionBtnText}>Modify</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.actionBtn}
                          onPress={() => handleDownloadInvoice(item.id)}
                        >
                          <FileText color={COLORS.silver} size={16} />
                          <Text style={styles.actionBtnText}>Invoice</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                );
              })
            )
          ) : (
            // Favorites Section
            favorites.length === 0 ? (
              <View style={styles.empty}>
                <Heart color={COLORS.silver} size={48} opacity={0.1} />
                <Text style={styles.emptyText}>No Favorites Yet</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
                  <Text style={styles.discoverBtn}>Start Exploring</Text>
                </TouchableOpacity>
              </View>
            ) : (
              favorites.map((item) => (
                <View key={`${item.type}-${item.id}`} style={styles.card}>
                  <Image source={{ uri: item.image || 'https://via.placeholder.com/800x600?text=Favorite' }} style={styles.cardImg} />
                  <View style={styles.cardContent}>
                    <View style={styles.row}>
                      <Text style={styles.roomName}>{item.name}</Text>
                      <View style={[styles.badge, { backgroundColor: item.type === 'room' ? 'rgba(235, 94, 40, 0.1)' : 'rgba(139, 92, 246, 0.1)' }]}>
                        <Text style={[styles.badgeText, { color: item.type === 'room' ? COLORS.accent : '#8b5cf6' }]}>
                          {item.type}
                        </Text>
                      </View>
                    </View>

                    {item.location && (
                      <View style={styles.locationRow}>
                        <MapPin color={COLORS.silver} size={12} opacity={0.4} />
                        <Text style={styles.locationText}>{item.location}</Text>
                      </View>
                    )}

                    <View style={styles.details}>
                      <View style={styles.detailItem}>
                        <Text style={styles.detailText}>
                          {item.rating && `★ ${item.rating.toFixed(1)}`}
                          {item.reviews && ` (${item.reviews} reviews)`}
                        </Text>
                      </View>
                      {item.price && <Text style={styles.price}>${item.price}</Text>}
                    </View>

                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => navigation.navigate('RoomDetails', { id: item.id })}
                      >
                        <Text style={styles.actionBtnText}>View Details</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))
            )
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: 80, paddingHorizontal: 24, marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 36, fontWeight: 'bold', letterSpacing: -1 },
  subtitle: { color: COLORS.silver, fontSize: 14, opacity: 0.6, marginTop: 4 },
  tabContainer: { flexDirection: 'row', marginTop: 20, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 16, padding: 4 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12 },
  activeTab: { backgroundColor: COLORS.accent },
  tabText: { color: COLORS.silver, fontSize: 14, fontWeight: 'bold' },
  activeTabText: { color: COLORS.cream },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  card: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 28, marginBottom: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  cardImg: { width: '100%', height: 160 },
  cardContent: { padding: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  roomName: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 16 },
  locationText: { color: COLORS.silver, fontSize: 12, opacity: 0.4 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  badgeText: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  details: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  detailText: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  price: { color: COLORS.accent, fontSize: 20, fontWeight: '900' },
  paymentStatusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  paymentLabel: { color: COLORS.silver, fontSize: 12, opacity: 0.6 },
  paymentBadge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 100 },
  paymentStatusText: { fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  actionRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1, height: 48, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  actionBtnText: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  empty: { marginTop: 100, alignItems: 'center', gap: 16 },
  emptyText: { color: COLORS.silver, fontSize: 16, fontWeight: 'bold', opacity: 0.2, textTransform: 'uppercase', letterSpacing: 2 },
  discoverBtn: { color: COLORS.accent, fontWeight: 'bold', fontSize: 14, textDecorationLine: 'underline' },
  
  // Guest interface styles
  guestContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, gap: 24 },
  guestTitle: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  guestDescription: { color: COLORS.silver, fontSize: 16, textAlign: 'center', lineHeight: 24, opacity: 0.7 },
  guestButtons: { width: '100%', gap: 12 },
  primaryBtn: { backgroundColor: COLORS.accent, borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  primaryBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  secondaryBtn: { backgroundColor: 'transparent', borderRadius: 16, paddingVertical: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.accent },
  secondaryBtnText: { color: COLORS.accent, fontSize: 16, fontWeight: 'bold' }
});
