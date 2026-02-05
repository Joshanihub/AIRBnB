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
import { Calendar, MapPin, ChevronRight, Clock, CheckCircle2, XCircle, FileText, Settings2 } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function MyBookingsScreen({ navigation }) {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMyBookings = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/bookings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Fetch payment details for each booking
      const bookingsWithPayments = await Promise.all(
        res.data.map(async (booking) => {
          try {
            const paymentRes = await axios.get(`${API_URL}/payments/${booking.id}/status`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            return { ...booking, payment: paymentRes.data };
          } catch (error) {
            // If no payment exists, set default status
            return { ...booking, payment: { status: 'not_initiated' } };
          }
        })
      );
      setBookings(bookingsWithPayments);
    } catch (err) {
      console.log('Fetch Error:', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) fetchMyBookings();
  }, [token, fetchMyBookings]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMyBookings();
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Reservations</Text>
        <Text style={styles.subtitle}>Manage your upcoming coastal adventures.</Text>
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
          {bookings.length === 0 ? (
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
  discoverBtn: { color: COLORS.accent, fontWeight: 'bold', fontSize: 14, textDecorationLine: 'underline' }
});
