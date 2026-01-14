import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Image
} from 'react-native';
import { Calendar, MapPin, ChevronRight, Clock, CheckCircle2, XCircle } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1';

export default function MyBookingsScreen({ navigation }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real app, use stored token
    const fetchMyBookings = async () => {
      try {
        // Mocking client bookings for now
        setBookings([
          { id: 1, room_name: 'Luxury Ocean Suite', check_in: '2024-05-10', status: 'confirmed', price: 750, img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945' },
          { id: 2, room_name: 'Mountain View Cabin', check_in: '2024-06-01', status: 'pending', price: 240, img: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b' }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchMyBookings();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'confirmed': return { bg: 'rgba(74, 222, 128, 0.1)', text: '#4ade80', icon: CheckCircle2 };
      case 'pending': return { bg: 'rgba(235, 94, 40, 0.1)', text: COLORS.accent, icon: Clock };
      default: return { bg: 'rgba(248, 113, 113, 0.1)', text: '#f87171', icon: XCircle };
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Reservations</Text>
        <Text style={styles.subtitle}>Track your upcoming coastal adventures.</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.accent} size="large" style={{ marginTop: 50 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {bookings.map((item) => {
            const status = getStatusStyle(item.status);
            const StatusIcon = status.icon;
            return (
              <TouchableOpacity 
                key={item.id} 
                style={styles.card}
                onPress={() => navigation.navigate('RoomDetails', { id: item.id })}
              >
                <Image source={{ uri: item.img }} style={styles.cardImg} />
                <View style={styles.cardContent}>
                  <View style={styles.row}>
                    <Text style={styles.roomName}>{item.room_name}</Text>
                    <View style={[styles.badge, { backgroundColor: status.bg }]}>
                      <StatusIcon color={status.text} size={10} />
                      <Text style={[styles.badgeText, { color: status.text }]}>{item.status}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.details}>
                    <View style={styles.detailItem}>
                      <Calendar color={COLORS.silver} size={14} opacity={0.5} />
                      <Text style={styles.detailText}>{item.check_in}</Text>
                    </View>
                    <Text style={styles.price}>${item.price}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: 80, paddingHorizontal: 24, marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  subtitle: { color: COLORS.silver, fontSize: 14, opacity: 0.6, marginTop: 4 },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  card: { backgroundColor: COLORS.glass, borderRadius: 24, marginBottom: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  cardImg: { width: '100%', height: 150 },
  cardContent: { padding: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  roomName: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  badgeText: { fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  details: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  detailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  detailText: { color: COLORS.silver, fontSize: 13, opacity: 0.6 },
  price: { color: COLORS.accent, fontSize: 18, fontWeight: 'bold' }
});
