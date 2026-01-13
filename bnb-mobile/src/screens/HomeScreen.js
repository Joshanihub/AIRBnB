import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  ImageBackground, 
  TouchableOpacity, 
  Dimensions 
} from 'react-native';
import { Wifi, Dumbbell, Wind, Utensils, Flame, ArrowRight, Star } from 'lucide-react-native';
import { COLORS } from '../theme/colors';

const { width } = Dimensions.get('window');

const services = [
  { name: 'WiFi', icon: Wifi },
  { name: 'Gym', icon: Dumbbell },
  { name: 'AC', icon: Wind },
  { name: 'Dining', icon: Utensils },
];

export default function HomeScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb' }}
        style={styles.hero}
      >
        <View style={styles.overlay}>
          <View style={styles.heroContent}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Premium Coastal Retreats</Text>
            </View>
            <Text style={styles.heroTitle}>Your Perfect{"\n"}Getaway Awaits</Text>
            <Text style={styles.heroSubtitle}>
              Experience luxury and comfort in our hand-picked coastal retreats.
            </Text>
            <TouchableOpacity 
              style={styles.ctaButton}
              onPress={() => navigation.navigate('Home', { screen: 'Explore' })}
            >
              <Text style={styles.ctaText}>Explore Rooms</Text>
              <ArrowRight color={COLORS.cream} size={20} />
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>

      {/* Philosophy Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Refined Hospitality</Text>
        <View style={styles.accentBar} />
        <Text style={styles.description}>
          Our BnB offers a unique blend of comfort, style, and hospitality. 
          Whether you're traveling for business or leisure.
        </Text>

        <View style={styles.glassPanel}>
          <Text style={styles.panelTitle}>Premium Services</Text>
          <View style={styles.servicesGrid}>
            {services.map((s, i) => (
              <View key={i} style={styles.serviceItem}>
                <View style={styles.iconBox}>
                  <s.icon color={COLORS.accent} size={20} />
                </View>
                <Text style={styles.serviceName}>{s.name}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      {/* Featured Section placeholder */}
      <View style={[styles.section, { paddingBottom: 100 }]}>
        <View style={styles.row}>
          <Text style={styles.sectionTitle}>Featured Stays</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Home', { screen: 'Explore' })}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.featuredCard}
          onPress={() => navigation.navigate('Home', { screen: 'RoomDetails', params: { id: 1 } })}
        >
          <ImageBackground 
            source={{ uri: 'https://images.unsplash.com/photo-1566073771259-6a8506099945' }}
            style={styles.featuredImg}
            imageStyle={{ borderRadius: 32 }}
          >
            <View style={styles.cardOverlay}>
              <View style={styles.cardHeader}>
                <View style={styles.ratingBadge}>
                  <Star color={COLORS.accent} size={12} fill={COLORS.accent} />
                  <Text style={styles.ratingText}>4.9</Text>
                </View>
                <Text style={styles.priceText}>$250 / night</Text>
              </View>
              <Text style={styles.cardTitle}>Luxury Ocean Suite</Text>
            </View>
          </ImageBackground>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  hero: { width: width, height: 600 },
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(37, 36, 34, 0.4)', 
    justifyContent: 'center', 
    padding: 24 
  },
  heroContent: { marginTop: 100 },
  badge: { 
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(235, 94, 40, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(235, 94, 40, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    marginBottom: 20
  },
  badgeText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  heroTitle: { color: COLORS.cream, fontSize: 48, fontWeight: 'bold', letterSpacing: -2, lineHeight: 48, marginBottom: 16 },
  heroSubtitle: { color: COLORS.cream, fontSize: 18, opacity: 0.8, marginBottom: 32, lineHeight: 26 },
  ctaButton: { 
    backgroundColor: COLORS.accent, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 10
  },
  ctaText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 },
  section: { padding: 24, paddingTop: 40 },
  sectionTitle: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold', letterSpacing: -1 },
  accentBar: { width: 40, height: 4, backgroundColor: COLORS.accent, borderRadius: 2, marginVertical: 16 },
  description: { color: COLORS.silver, fontSize: 16, opacity: 0.6, lineHeight: 24, marginBottom: 32 },
  glassPanel: { 
    backgroundColor: COLORS.glass, 
    borderRadius: 32, 
    padding: 24, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)' 
  },
  panelTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  servicesGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  serviceItem: { alignItems: 'center', gap: 8 },
  iconBox: { 
    width: 50, 
    height: 50, 
    backgroundColor: 'rgba(255,255,255,0.05)', 
    borderRadius: 15, 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  serviceName: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  seeAll: { color: COLORS.accent, fontWeight: 'bold', fontSize: 14 },
  featuredCard: { height: 350, width: '100%' },
  featuredImg: { flex: 1 },
  cardOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.3)', 
    borderRadius: 32, 
    justifyContent: 'flex-end', 
    padding: 24 
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  ratingBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(37, 36, 34, 0.8)', 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    borderRadius: 10,
    gap: 4
  },
  ratingText: { color: COLORS.cream, fontSize: 12, fontWeight: 'bold' },
  priceText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 14 },
  cardTitle: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' }
});
