import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { Heart, Home, Star, MapPin, Share2 } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { API_URL } from '../config/api';
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';

export default function SavedScreen({ navigation }) {
  const { token } = useAuth();
  const [savedRooms, setSavedRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (token) fetchSaved();
  }, [token]);

  const fetchSaved = async () => {
    try {
      const res = await axios.get(`${API_URL}/rooms/saved`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSavedRooms(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('RoomDetails', { id: item.id })}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.images?.[0]?.image_url }} style={styles.image} />
        <TouchableOpacity style={styles.heartBtn}>
          <Heart color="#ef4444" fill="#ef4444" size={20} />
        </TouchableOpacity>
        {item.isGuestFavorite && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Guest Favorite</Text>
          </View>
        )}
      </div>
      <View style={styles.info}>
        <View style={styles.rowBetween}>
          <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
          <View style={styles.rating}>
            <Star color={COLORS.accent} fill={COLORS.accent} size={14} />
            <Text style={styles.ratingText}>{item.avgRating?.toFixed(1) || 'N/A'}</Text>
          </View>
        </View>
        <Text style={styles.address}>{item.address}</Text>
        <Text style={styles.price}>${item.price_per_night} <Text style={styles.priceLabel}>/ night</Text></Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color={COLORS.accent} size="large" />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Saved Stays</Text>
        <Text style={styles.subtitle}>{savedRooms.length} properties saved</Text>
      </View>

      {savedRooms.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Heart color={COLORS.silver} size={60} opacity={0.1} />
          <Text style={styles.emptyTitle}>No saved stays yet</Text>
          <Text style={styles.emptySubtitle}>Tap the heart icon on any stay to save it here for later.</Text>
          <TouchableOpacity style={styles.exploreBtn} onPress={() => navigation.navigate('Home')}>
            <Text style={styles.exploreBtnText}>Explore Stays</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={savedRooms}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchSaved(); }} tintColor={COLORS.accent} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  header: { padding: 24, paddingTop: 60 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold' },
  subtitle: { color: COLORS.silver, fontSize: 12, opacity: 0.4, fontWeight: 'bold', textTransform: 'uppercase', marginTop: 4 },
  list: { padding: 24, paddingTop: 0 },
  card: { marginBottom: 32, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  imageContainer: { height: 200, width: '100%' },
  image: { width: '100%', height: '100%' },
  heartBtn: { position: 'absolute', top: 16, right: 16, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  badge: { position: 'absolute', top: 16, left: 16, backgroundColor: COLORS.accent, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  info: { padding: 20 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  name: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', flex: 1 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  address: { color: COLORS.silver, fontSize: 13, opacity: 0.4, marginBottom: 12 },
  price: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  priceLabel: { fontSize: 12, fontWeight: 'normal', color: COLORS.silver, opacity: 0.4 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginTop: 24 },
  emptySubtitle: { color: COLORS.silver, fontSize: 14, opacity: 0.4, textAlign: 'center', marginTop: 12, lineHeight: 22 },
  exploreBtn: { marginTop: 32, backgroundColor: COLORS.accent, paddingHorizontal: 40, paddingVertical: 16, borderRadius: 20 },
  exploreBtnText: { color: COLORS.cream, fontWeight: 'bold' }
});
