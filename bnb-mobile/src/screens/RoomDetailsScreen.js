import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity, 
  Dimensions,
  Linking
} from 'react-native';
import { 
  Wifi, 
  Dumbbell, 
  Wind, 
  Utensils, 
  MapPin, 
  Star, 
  ChevronLeft, 
  Navigation,
  ShieldCheck
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';

const { width } = Dimensions.get('window');

const amenityIcons = {
  'WiFi': Wifi,
  'Gym': Dumbbell,
  'AC': Wind,
  'Dining': Utensils,
};

export default function RoomDetailsScreen({ route, navigation }) {
  const [isLocating, setIsLocating] = useState(false);

  // Mock data for now, ideally fetched based on route.params.id
  const room = {
    name: 'Luxury Ocean Suite',
    price_per_night: 250,
    address: 'Mombasa, North Coast',
    description: 'Indulge in the ultimate coastal experience. This master suite offers panoramic ocean views, contemporary African decor, and seamless indoor-outdoor living spaces.',
    amenities: ['WiFi', 'Gym', 'AC', 'Dining'],
    latitude: -1.286389,
    longitude: 36.817223
  };

  const handleGetDirections = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${room.latitude},${room.longitude}&travelmode=driving`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Gallery */}
        <View style={styles.gallery}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1566073771259-6a8506099945' }} 
            style={styles.mainImg}
          />
          <TouchableOpacity 
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft color={COLORS.cream} size={24} />
          </TouchableOpacity>
          <View style={styles.priceTag}>
            <Text style={styles.priceText}>${room.price_per_night} / night</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.badgeRow}>
              <View style={styles.coastalBadge}>
                <Text style={styles.coastalText}>Coastal View</Text>
              </View>
              <View style={styles.ratingRow}>
                <Star color={COLORS.accent} size={14} fill={COLORS.accent} />
                <Text style={styles.ratingText}>4.9</Text>
              </View>
            </View>
            <Text style={styles.title}>{room.name}</Text>
            <View style={styles.locationRow}>
              <MapPin color={COLORS.accent} size={18} />
              <Text style={styles.locationText}>{room.address}</Text>
            </View>
          </View>

          <View style={styles.glassPanel}>
            <Text style={styles.panelTitle}>Property Overview</Text>
            <View style={styles.amenitiesGrid}>
              {room.amenities.map((item, i) => {
                const Icon = amenityIcons[item] || ShieldCheck;
                return (
                  <View key={i} style={styles.amenityItem}>
                    <View style={styles.iconBox}>
                      <Icon color={COLORS.accent} size={20} />
                    </View>
                    <Text style={styles.amenityText}>{item}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.descSection}>
            <Text style={styles.descTitle}>Description</Text>
            <Text style={styles.description}>{room.description}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalLabel}>Total Price</Text>
          <Text style={styles.totalPrice}>${room.price_per_night}</Text>
        </View>
        <View style={styles.actions}>
           <TouchableOpacity 
            style={styles.navBtn}
            onPress={handleGetDirections}
           >
             <Navigation color={COLORS.cream} size={20} />
           </TouchableOpacity>
           <TouchableOpacity style={styles.bookBtn}>
              <Text style={styles.bookText}>Book Now</Text>
           </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  gallery: { height: 400, position: 'relative' },
  mainImg: { width: width, height: 400 },
  backBtn: { position: 'absolute', top: 60, left: 24, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(37, 36, 34, 0.6)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  priceTag: { position: 'absolute', bottom: 24, right: 24, backgroundColor: COLORS.dark + 'E6', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  priceText: { color: COLORS.accent, fontWeight: 'bold', fontSize: 16 },
  content: { padding: 24, paddingBottom: 120 },
  header: { marginBottom: 32 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  coastalBadge: { backgroundColor: 'rgba(235, 94, 40, 0.1)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, borderWeight: 1, borderColor: 'rgba(235, 94, 40, 0.2)' },
  coastalText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 14 },
  title: { color: COLORS.cream, fontSize: 36, fontWeight: 'bold', letterSpacing: -1, marginBottom: 8 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { color: COLORS.silver, fontSize: 14, opacity: 0.6 },
  glassPanel: { backgroundColor: COLORS.glass, borderRadius: 32, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 32 },
  panelTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  amenityItem: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '45%' },
  iconBox: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  amenityText: { color: COLORS.silver, fontSize: 13, fontWeight: 'bold' },
  descSection: { gap: 12 },
  descTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  description: { color: COLORS.silver, fontSize: 16, lineHeight: 26, opacity: 0.6 },
  bottomBar: { 
    position: 'absolute', 
    bottom: 0, 
    left: 0, 
    right: 0, 
    backgroundColor: COLORS.dark, 
    padding: 24, 
    paddingBottom: 40,
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)'
  },
  totalLabel: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.4 },
  totalPrice: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  actions: { flexDirection: 'row', gap: 12 },
  navBtn: { width: 60, height: 60, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  bookBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 32, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  bookText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 }
});
