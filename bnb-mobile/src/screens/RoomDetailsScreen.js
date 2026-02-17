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
  Share,
  Alert
} from 'react-native';
import { 
  ArrowLeft, Star, Wifi, Wind, Tv, Utensils, Car, PawPrint, Dumbbell, Droplet, Sun, Trees, Sparkles, Award, Share2, Heart, Lock, Thermometer, Lightbulb, ShieldCheck
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { roomsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { AuthGuard } from '../components/AuthGuard';

const { width } = Dimensions.get('window');

const AmenityIcon = ({ name }) => {
  const iconProps = { color: COLORS.silver, size: 24 };
  switch (name.toLowerCase()) {
    case 'wifi': return <Wifi {...iconProps} />;
    case 'air conditioning': return <Wind {...iconProps} />;
    case 'tv': return <Tv {...iconProps} />;
    case 'kitchen': return <Utensils {...iconProps} />;
    case 'free parking': return <Car {...iconProps} />;
    case 'pets allowed': return <PawPrint {...iconProps} />;
    case 'gym': return <Dumbbell {...iconProps} />;
    case 'pool': return <Droplet {...iconProps} />;
    case 'patio': return <Sun {...iconProps} />;
    case 'garden': return <Trees {...iconProps} />;
    case 'cleaning included': return <Sparkles {...iconProps} />;
    default: return null;
  }
};

const SmartHomeControl = ({ icon, label, value }) => (
  <View style={styles.smartControl}>
    {icon}
    <Text style={styles.smartLabel}>{label}</Text>
    <Text style={styles.smartValue}>{value}</Text>
  </View>
);

export default function RoomDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const { token } = useAuth();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchRoomDetails = async () => {
      setLoading(true);
      try {
        const res = await roomsAPI.getById(id);
        setRoom(res.data);
        if (token) {
          const savedRes = await roomsAPI.getSaved(token);
          setIsFavorite(savedRes.data.some(r => r.id === parseInt(id)));
        }
      } catch (err) {
        Alert.alert("Error", "Could not load property details.");
      } finally {
        setLoading(false);
      }
    };
    fetchRoomDetails();
  }, [id, token]);

  const handleToggleSave = async () => {
    if (!token) {
      // Will trigger auth modal through AuthGuard
      return false;
    }
    try {
      const res = await roomsAPI.saveRoom(id, token);
      setIsFavorite(res.data.saved);
    } catch (err) { console.error(err); }
  };

  const handleShare = async () => {
    try {
      const result = await Share.share({
        message: `Check out this amazing place: ${room.name} in ${room.address}\n\n${room.images?.[0]?.image_url || ''}`,
        url: `https://bnb.app/rooms/${id}`,
        title: room.name
      });
      
      if (result.action === Share.sharedAction) {
        console.log('Shared successfully');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading || !room) return (
    <View style={styles.center}><ActivityIndicator color={COLORS.accent} size="large" /></View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.gallery}>
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={(e) => setActiveImage(Math.round(e.nativeEvent.contentOffset.x / width))}>
                {room.images?.map((img, i) => <Image key={i} source={{ uri: img.image_url }} style={styles.mainImage} />)}
            </ScrollView>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}><ArrowLeft color={COLORS.cream} size={20} /></TouchableOpacity>
            
            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity style={styles.actionBtn} onPress={handleToggleSave}>
                <Heart color={isFavorite ? COLORS.accent : COLORS.silver} size={20} fill={isFavorite ? COLORS.accent : 'none'} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
                <Share2 color={COLORS.silver} size={20} />
              </TouchableOpacity>
            </View>
        </View>

        <View style={styles.content}>
          {/* ECO BADGE */}
          {room.is_eco && (
            <View style={styles.ecoBadge}>
              <ShieldCheck color="#22c55e" size={16} />
              <Text style={styles.ecoBadgeText}>Eco-Certified Property</Text>
            </View>
          )}

          <Text style={styles.roomName}>{room.name}</Text>
          <Text style={styles.locationText}>{room.address}</Text>

          <View style={styles.divider} />

          {/* SMART HOME CONTROLS */}
          <Text style={styles.sectionTitle}>Smart Home Status</Text>
          <View style={styles.smartHomeGrid}>
            <SmartHomeControl icon={<Lock color={COLORS.accent} size={24} />} label="Smart Lock" value={room.smart_lock_status || 'N/A'} />
            <SmartHomeControl icon={<Thermometer color={COLORS.accent} size={24} />} label="Climate" value={`${room.climate_temp || 'N/A'}°C`} />
            <SmartHomeControl icon={<Lightbulb color={COLORS.accent} size={24} />} label="Lights" value={room.lights_status || 'N/A'} />
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>About this space</Text>
          <Text style={styles.description}>{room.about_space || room.description}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>What this place offers</Text>
          <View style={styles.amenitiesGrid}>
            {room.services?.map(({ service }) => (
              <View key={service.id} style={styles.amenityItem}>
                <AmenityIcon name={service.name} />
                <Text style={styles.amenityText}>{service.name}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <Text style={styles.price}>${room.price_per_night} <Text style={styles.priceLabel}>/ night</Text></Text>
        <AuthGuard navigation={navigation} feature="book this property">
          <TouchableOpacity style={styles.reserveBtn} onPress={() => navigation.navigate('Checkout', { roomId: room.id })}>
            <Text style={styles.reserveText}>Reserve</Text>
          </TouchableOpacity>
        </AuthGuard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.dark },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
    gallery: { height: 300, width: width, position: 'relative' },
    mainImage: { width: width, height: '100%' },
    backBtn: { position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40, left: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    actionButtons: { position: 'absolute', top: Platform.OS === 'ios' ? 60 : 40, right: 20, flexDirection: 'row', gap: 10 },
    actionBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    content: { padding: 20, paddingBottom: 120 },
    ecoBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(34, 197, 94, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, alignSelf: 'flex-start', marginBottom: 16 },
    ecoBadgeText: { color: '#22c55e', fontSize: 12, fontWeight: 'bold', marginLeft: 6 },
    roomName: { color: COLORS.cream, fontSize: 26, fontWeight: 'bold' },
    locationText: { color: COLORS.silver, fontSize: 14, marginTop: 8 },
    divider: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 20 },
    sectionTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
    smartHomeGrid: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: COLORS.glass, borderRadius: 16, padding: 16 },
    smartControl: { alignItems: 'center', gap: 8 },
    smartLabel: { color: COLORS.silver, fontSize: 12, opacity: 0.7 },
    smartValue: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
    description: { color: COLORS.silver, fontSize: 15, lineHeight: 22 },
    amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 15 },
    amenityItem: { flexDirection: 'row', alignItems: 'center', gap: 10, width: '48%' },
    amenityText: { color: COLORS.silver, fontSize: 14 },
    bottomBar: { position: 'absolute', bottom: 0, width: '100%', padding: 20, backgroundColor: COLORS.dark, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingBottom: Platform.OS === 'ios' ? 40 : 20 },
    price: { color: COLORS.cream, fontSize: 22, fontWeight: 'bold' },
    priceLabel: { color: COLORS.silver, opacity: 0.7, fontSize: 12, fontWeight: 'normal' },
    reserveBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 25, paddingVertical: 15, borderRadius: 15 },
    reserveText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 }
});
