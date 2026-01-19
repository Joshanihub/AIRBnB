import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Platform,
  Linking
} from 'react-native';
import { 
  ArrowLeft, Star, MapPin,
  Wifi, Wind, ShieldCheck,
  Navigation, Share2, Heart
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import * as Location from 'expo-location';
import axios from 'axios';
import { API_URL } from '../config/api';

const { width } = Dimensions.get('window');

export default function RoomDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const [room, setRoom] = useState(null);
  const [hostRooms, setHostRooms] = useState([]);
  const [adminPicks, setAdminPicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    fetchRoomDetails();
  }, [id]);

  const fetchRoomDetails = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/rooms/${id}`);
      const roomData = res.data;
      setRoom(roomData);

      // Fetch more from this host
      const hostRes = await axios.get(`${API_URL}/rooms?owner_id=${roomData.owner_id}&exclude_id=${id}`);
      setHostRooms(hostRes.data);

      // Fetch admin recommendations (mocking with top rated)
      const adminRes = await axios.get(`${API_URL}/rooms?radius=500&exclude_id=${id}`);
      setAdminPicks(adminRes.data.filter(r => r.owner_id !== roomData.owner_id).slice(0, 4));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDirections = async () => {
    setIsLocating(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    const dest = `${room.latitude},${room.longitude}`;

    if (status === 'granted') {
      let loc = await Location.getCurrentPositionAsync({});
      const origin = `${loc.coords.latitude},${loc.coords.longitude}`;
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`);
    } else {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${dest}`);
    }
    setIsLocating(false);
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color={COLORS.accent} size="large" />
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Gallery */}
        <View style={styles.gallery}>
          <Image source={{ uri: room.images?.[0] }} style={styles.mainImage} />
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ArrowLeft color={COLORS.cream} size={20} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <Text style={styles.roomName}>{room.name}</Text>
          <View style={styles.locationRow}>
            <MapPin color={COLORS.accent} size={14} />
            <Text style={styles.locationText}>{room.address || 'Mombasa, North Coast'}</Text>
          </View>

          <View style={styles.amenities}>
            {room.amenities?.map((a, i) => (
              <View key={i} style={styles.amenityBadge}>
                <Text style={styles.amenityText}>{a}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>About this stay</Text>
          <Text style={styles.description}>{room.description}</Text>

          {/* More from Host */}
          {hostRooms.length > 0 && (
            <View style={styles.recsSection}>
              <Text style={styles.sectionTitle}>More from {room.owner_name}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {hostRooms.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.recCard}
                    onPress={() => navigation.push('RoomDetails', { id: item.id })}
                  >
                    <Image source={{ uri: item.images?.[0] }} style={styles.recImage} />
                    <Text style={styles.recName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.recPrice}>${item.price_per_night} / night</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Admin Recommendations */}
          <View style={[styles.recsSection, {marginTop: 40}]}>
            <Text style={styles.sectionTitle}>Hand-picked for you</Text>
            <View style={styles.adminGrid}>
              {adminPicks.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.adminCard}
                  onPress={() => navigation.push('RoomDetails', { id: item.id })}
                >
                  <Image source={{ uri: item.images?.[0] }} style={styles.adminImage} />
                  <View style={styles.adminInfo}>
                     <Text style={styles.recName} numberOfLines={1}>{item.name}</Text>
                     <Text style={styles.recPrice}>${item.price_per_night}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.price}>${room.price_per_night}</Text>
          <Text style={styles.priceLabel}>Total per night</Text>
        </View>
        <TouchableOpacity style={styles.bookBtn} onPress={handleDirections}>
          <Navigation color={COLORS.cream} size={18} />
          <Text style={styles.bookBtnText}>Directions</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  gallery: { height: 350, width: '100%' },
  mainImage: { width: '100%', height: '100%' },
  backBtn: { position: 'absolute', top: 50, left: 20, width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  content: { padding: 24 },
  roomName: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', tracking: -1 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  locationText: { color: COLORS.silver, opacity: 0.6, fontSize: 14 },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 24 },
  amenityBadge: { backgroundColor: 'rgba(235, 94, 40, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(235, 94, 40, 0.2)' },
  amenityText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold' },
  sectionTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  description: { color: COLORS.silver, fontSize: 16, lineHeight: 24, opacity: 0.6, marginBottom: 32 },
  recsSection: { marginTop: 20 },
  recCard: { width: 220, marginRight: 16 },
  recImage: { width: 220, height: 140, borderRadius: 24, marginBottom: 12 },
  recName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  recPrice: { color: COLORS.silver, opacity: 0.4, fontSize: 12, fontWeight: 'bold', marginTop: 4 },
  adminGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  adminCard: { width: (width - 64) / 2, marginBottom: 20 },
  adminImage: { width: '100%', height: 120, borderRadius: 20 },
  adminInfo: { marginTop: 10 },
  bottomBar: { position: 'absolute', bottom: 0, width: '100%', padding: 24, backgroundColor: COLORS.dark, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  priceLabel: { color: COLORS.silver, opacity: 0.4, fontSize: 10, fontWeight: 'bold' },
  bookBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 24, paddingVertical: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bookBtnText: { color: COLORS.cream, fontWeight: 'bold' }
});
