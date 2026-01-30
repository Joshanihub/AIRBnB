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
  Linking,
  Share
} from 'react-native';
import { 
  ArrowLeft, Star, MapPin,
  Wifi, Wind, ShieldCheck,
  Navigation, Share2, Heart,
  Leaf, Lock, MessageCircle, Zap, Thermometer, Lightbulb, ChevronRight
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
  const [isFavorite, setIsFavorite] = useState(false);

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

      // Fetch admin recommendations
      const adminRes = await axios.get(`${API_URL}/rooms?radius=500&exclude_id=${id}`);
      setAdminPicks(adminRes.data.filter(r => r.owner_id !== roomData.owner_id).slice(0, 4));

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${room.name} on AIRBnb!`,
        url: `https://air-bnb.com/rooms/${room.id}`
      });
    } catch (error) {
      console.error(error.message);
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
          <View style={styles.topActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setIsFavorite(!isFavorite)}>
              <Heart color={isFavorite ? '#ef4444' : COLORS.cream} size={20} fill={isFavorite ? '#ef4444' : 'transparent'} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
              <Share2 color={COLORS.cream} size={20} />
            </TouchableOpacity>
          </View>
          <View style={styles.floatingBadges}>
             <View style={styles.fBadge}>
                <Text style={styles.fBadgeText}>Guest Favorite</Text>
             </View>
             <View style={[styles.fBadge, { backgroundColor: 'rgba(34, 197, 94, 0.2)', borderColor: 'rgba(34, 197, 94, 0.2)' }]}>
                <Leaf color="#4ade80" size={10} />
                <Text style={[styles.fBadgeText, { color: '#4ade80' }]}>Eco-Certified</Text>
             </View>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.roomName}>{room.name}</Text>
              <View style={styles.locationRow}>
                <MapPin color={COLORS.accent} size={14} />
                <Text style={styles.locationText}>{room.address || 'Mombasa, North Coast'}</Text>
              </View>
            </View>
            <View style={styles.hostBadge}>
               <MessageCircle color={COLORS.accent} size={24} />
            </View>
          </View>

          {/* Smart Home Features (Mobile Integration) */}
          <View style={styles.smartSection}>
             <Text style={styles.subTitle}>Stay Control</Text>
             <View style={styles.smartGrid}>
                <TouchableOpacity style={styles.smartCard}>
                   <Lock color={COLORS.silver} size={20} opacity={0.4} />
                   <Text style={styles.smartLabel}>Lock</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.smartCard}>
                   <Thermometer color={COLORS.silver} size={20} opacity={0.4} />
                   <Text style={styles.smartLabel}>Temp</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.smartCard}>
                   <Lightbulb color={COLORS.silver} size={20} opacity={0.4} />
                   <Text style={styles.smartLabel}>Lights</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.smartCard}>
                   <Zap color={COLORS.silver} size={20} opacity={0.4} />
                   <Text style={styles.smartLabel}>Energy</Text>
                </TouchableOpacity>
             </View>
             <Text style={styles.footerNote}>Available after check-in</Text>
          </View>

          <View style={styles.amenities}>
            {room.amenities?.map((a, i) => (
              <View key={i} style={styles.amenityBadge}>
                <ShieldCheck color={COLORS.accent} size={12} />
                <Text style={styles.amenityText}>{a}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>About this stay</Text>
          <Text style={styles.description}>{room.description || 'A unique stay experience tailored for your comfort.'}</Text>

          {/* More from Host */}
          {hostRooms.length > 0 && (
            <View style={styles.recsSection}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>More from this host</Text>
                <ChevronRight color={COLORS.silver} size={16} opacity={0.4} />
              </View>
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
          <View style={[styles.recsSection, {marginTop: 40, paddingBottom: 120}]}>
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
        <TouchableOpacity style={styles.bookBtn} onPress={() => navigation.navigate('Checkout', { id: room.id })}>
          <Text style={styles.bookBtnText}>Reserve</Text>
          <ArrowRight color={COLORS.cream} size={18} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  gallery: { height: 400, width: '100%' },
  mainImage: { width: '100%', height: '100%' },
  backBtn: { position: 'absolute', top: 50, left: 20, width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  topActions: { position: 'absolute', top: 50, right: 20, flexDirection: 'row', gap: 12 },
  actionBtn: { width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  floatingBadges: { position: 'absolute', bottom: 20, left: 24, flexDirection: 'row', gap: 8 },
  fBadge: { backgroundColor: COLORS.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  fBadgeText: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  content: { padding: 24 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginBottom: 32 },
  roomName: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1, lineHeight: 36 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  locationText: { color: COLORS.silver, opacity: 0.6, fontSize: 14 },
  hostBadge: { width: 56, height: 56, borderRadius: 20, backgroundColor: 'rgba(235,94,40,0.1)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(235,94,40,0.2)' },
  smartSection: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 20, marginBottom: 32, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  subTitle: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, opacity: 0.4 },
  smartGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  smartCard: { alignItems: 'center', gap: 8 },
  smartLabel: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', opacity: 0.3 },
  footerNote: { color: COLORS.silver, fontSize: 9, textAlign: 'center', marginTop: 16, opacity: 0.2, fontWeight: 'bold' },
  amenities: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 32 },
  amenityBadge: { backgroundColor: 'rgba(255,255,255,0.03)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  amenityText: { color: COLORS.silver, fontSize: 11, fontWeight: 'bold', opacity: 0.6 },
  sectionTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginBottom: 16, letterSpacing: -0.5 },
  description: { color: COLORS.silver, fontSize: 16, lineHeight: 24, opacity: 0.6, marginBottom: 32 },
  recsSection: { marginTop: 20 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  recCard: { width: 220, marginRight: 16 },
  recImage: { width: 220, height: 140, borderRadius: 24, marginBottom: 12 },
  recName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  recPrice: { color: COLORS.silver, opacity: 0.4, fontSize: 12, fontWeight: 'bold', marginTop: 4 },
  adminGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  adminCard: { width: (width - 64) / 2, marginBottom: 20 },
  adminImage: { width: '100%', height: 120, borderRadius: 20 },
  adminInfo: { marginTop: 10 },
  bottomBar: { position: 'absolute', bottom: 0, width: '100%', padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, backgroundColor: COLORS.dark, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  priceLabel: { color: COLORS.silver, opacity: 0.4, fontSize: 10, fontWeight: 'bold' },
  bookBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 12, elevation: 8, shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  bookBtnText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 }
});
