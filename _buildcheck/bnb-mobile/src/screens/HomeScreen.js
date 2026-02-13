import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator
} from 'react-native';
import { Wifi, Dumbbell, Wind, Utensils, ArrowRight, Star, Compass } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { contentService } from '../services/contentService';
import { useTranslation } from '../hooks/useTranslation';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { t } = useTranslation();
  const [services, setServices] = useState([]);
  const [featuredContent, setFeaturedContent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const [servicesResponse, featuredResponse] = await Promise.all([
          contentService.getServices(),
          contentService.getFeaturedContent()
        ]);
        setServices(servicesResponse.data || []);
        setFeaturedContent(featuredResponse.data || []);
      } catch (error) {
        console.error('Failed to fetch content:', error);
        // Fallback to empty arrays
        setServices([]);
        setFeaturedContent([]);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <ImageBackground 
        source={{ uri: featuredContent[0]?.hero_image_url || 'https://images.unsplash.com/photo-1493809842364-78817add7ffb' }}
        style={styles.hero}
      >
        <View style={styles.overlay}>
          <View style={styles.heroContent}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{t('home.find_next_stay')}</Text>
            </View>
            <Text style={styles.heroTitle}>{t('home.stays_fit_plans')}</Text>
            <Text style={styles.heroSubtitle}>
              {t('home.browse_unique')}
            </Text>
            <TouchableOpacity 
              activeOpacity={0.8}
              style={styles.ctaButton}
              onPress={() => navigation.navigate('Explore')}
            >
              <Text style={styles.ctaText}>{t('common.explore')}</Text>
              <ArrowRight color={COLORS.cream} size={20} />
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>

      {/* Discovery Quick Access */}
      <View style={styles.discoveryRow}>
         <TouchableOpacity style={styles.discoveryCard} onPress={() => navigation.navigate('Experiences')}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
               <Compass color="#3b82f6" size={24} />
            </View>
            <Text style={styles.discoveryLabel}>{t('home.experiences')}</Text>
         </TouchableOpacity>
         <TouchableOpacity style={styles.discoveryCard} onPress={() => navigation.navigate('Explore')}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(235, 94, 40, 0.1)' }]}>
               <Star color={COLORS.accent} size={24} />
            </View>
            <Text style={styles.discoveryLabel}>{t('common.stays')}</Text>
         </TouchableOpacity>
      </View>

      {/* Philosophy Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('philosophy.stays_for_every_occasion')}</Text>
        <View style={styles.accentBar} />
        <Text style={styles.description}>
          {t('philosophy.find_homes_description')}
        </Text>

        <View style={styles.glassPanel}>
          <Text style={styles.panelTitle}>What we offer</Text>
          <View style={styles.servicesGrid}>
            {services.length > 0 ? services.map((s, i) => (
              <View key={i} style={styles.serviceItem}>
                <View style={styles.iconBox}>
                  <Text style={{ color: COLORS.accent, fontSize: 20 }}>{s.icon}</Text>
                </View>
                <Text style={styles.serviceName}>{s.name}</Text>
              </View>
            )) : (
              <Text style={styles.serviceName}>No services available yet.</Text>
            )}
          </View>
        </View>
      </View>

      {/* Featured Section */}
        <View style={[styles.section, { paddingBottom: 100 }]}>
        <View style={styles.row}>
          <Text style={styles.sectionTitle}>Places guests love</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {featuredContent.length > 0 ? (
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.featuredCard}
            onPress={() => navigation.navigate('Explore', { screen: 'RoomDetails', params: { id: featuredContent[0]?.id || 1 } })}
          >
            <ImageBackground
              source={{ uri: featuredContent[0].image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945' }}
              style={styles.featuredImg}
              imageStyle={{ borderRadius: 32 }}
            >
              <View style={styles.cardOverlay}>
                <View style={styles.cardHeader}>
                  <View style={styles.ratingBadge}>
                    <Star color={COLORS.accent} size={12} fill={COLORS.accent} />
                    <Text style={styles.ratingText}>{featuredContent[0].rating?.toFixed(1) || '0.0'} · Guest favorite</Text>
                  </View>
                  <Text style={styles.priceText}>{featuredContent[0].price || 'From $250'}</Text>
                </View>
                <Text style={styles.cardTitle}>{featuredContent[0].title}</Text>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        ) : (
          <Text style={styles.serviceName}>No featured content available yet.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  hero: { width: width, height: 650 },
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(37, 36, 34, 0.5)',
    justifyContent: 'center', 
    padding: 24 
  },
  heroContent: { marginTop: 120 },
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
  badgeText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5 },
  heroTitle: { color: COLORS.cream, fontSize: 52, fontWeight: 'bold', letterSpacing: -2, lineHeight: 52, marginBottom: 16 },
  heroSubtitle: { color: COLORS.cream, fontSize: 18, opacity: 0.8, marginBottom: 32, lineHeight: 26 },
  ctaButton: {
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 36,
    borderRadius: 24,
    alignSelf: 'flex-start',
    gap: 12,
    elevation: 10,
    boxShadow: `0px 8px 12px ${COLORS.accent}4D`,
  },
  ctaText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 },
  discoveryRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginTop: -40 },
  discoveryCard: { flex: 1, backgroundColor: COLORS.glass, borderRadius: 24, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', elevation: 5 },
  iconCircle: { width: 50, height: 50, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  discoveryLabel: { color: COLORS.cream, fontSize: 12, fontWeight: 'bold' },
  section: { padding: 24, paddingTop: 60 },
  sectionTitle: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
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
  featuredCard: { height: 400, width: '100%' },
  featuredImg: { flex: 1 },
  cardOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.3)', 
    borderRadius: 32, 
    justifyContent: 'flex-end', 
    padding: 32
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  ratingBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(37, 36, 34, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6
  },
  ratingText: { color: COLORS.cream, fontSize: 12, fontWeight: 'bold' },
  priceText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 },
  cardTitle: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold' }
});
