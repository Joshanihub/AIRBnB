import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { ArrowRight, Star, MapPin, Wifi, Car, Shield, Coffee } from 'lucide-react-native';
import { COLORS, colors, spacing, borderRadius, typography, shadows, layout } from '../theme';
import { Button, Card } from '../components/ui';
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
        console.log('API Response:', { servicesResponse, featuredResponse });
        
        setServices(servicesResponse?.data || []);
        setFeaturedContent(featuredResponse?.data?.featured || []);
      } catch (error) {
        console.error('Failed to fetch content:', error);
        // Fallback to mock data with modern icons
        setServices([
          { id: 1, name: 'High-Speed WiFi', icon: '📶', description: 'Stay connected' },
          { id: 2, name: 'Daily Cleaning', icon: '🧹', description: 'Fresh spaces' },
          { id: 3, name: '24/7 Security', icon: '🔒', description: 'Safe & secure' },
          { id: 4, name: 'Concierge Service', icon: '🎯', description: 'Personalized help' }
        ]);
        setFeaturedContent([
          { 
            id: 1, 
            title: 'Luxury Villa with Ocean View', 
            image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
            price: 'From $250/night',
            rating: 4.8
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  const renderServiceItem = (service, index) => (
    <View key={index} style={styles.serviceItem}>
      <View style={styles.iconBox}>
        <Text style={styles.serviceIcon}>{service.icon}</Text>
      </View>
      <Text style={styles.serviceName}>{service.name}</Text>
      {service.description && (
        <Text style={styles.serviceDescription}>{service.description}</Text>
      )}
    </View>
  );

  const renderFeaturedContent = () => {
    if (!featuredContent || featuredContent.length === 0) {
      return (
        <Card variant="glass" style={styles.emptyCard}>
          <Text style={styles.emptyText}>No featured content available yet.</Text>
        </Card>
      );
    }

    const item = featuredContent[0];
    return (
      <Card
        variant="elevated"
        size="large"
        image={item.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945'}
        imagePosition="background"
        title={item.title}
        subtitle={`${item.rating?.toFixed(1) || '0.0'} · Guest favorite`}
        badge="Featured"
        price={item.price || 'From $250'}
        onPress={() => navigation.navigate('Explore', { screen: 'RoomDetails', params: { id: item.id || 1 } })}
        style={styles.featuredCard}
      />
    );
  };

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
        source={{ uri: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb' }}
        style={styles.hero}
      >
        <View style={styles.overlay}>
          <View style={styles.heroContent}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Find Your Next Stay</Text>
            </View>
            <Text style={styles.heroTitle}>Stays That Fit Your Plans</Text>
            <Text style={styles.heroSubtitle}>
              Browse unique homes and plan your perfect trip
            </Text>
            <Button 
              title="Explore"
              icon={<ArrowRight color={COLORS.cream} size={20} />}
              variant="primary"
              size="large"
              onPress={() => navigation.navigate('Explore')}
              style={styles.ctaButton}
            />
          </View>
        </View>
      </ImageBackground>

      {/* Services Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>What we offer</Text>
        <FlatList
          data={services}
          renderItem={({ item, index }) => renderServiceItem(item, index)}
          keyExtractor={(item) => item.id.toString()}
          horizontal={false}
          numColumns={2}
          columnWrapperStyle={styles.servicesGrid}
          scrollEnabled={false}
        />
      </View>

      {/* Featured Section */}
      <View style={[styles.section, { paddingBottom: 100 }]}>
        <View style={styles.row}>
          <Text style={styles.sectionTitle}>Places guests love</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {renderFeaturedContent()}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.dark 
  },
  hero: { 
    width: width, 
    height: layout.screen.height * 0.6,
  },
  overlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[8],
  },
  heroContent: {
    alignItems: 'center',
    marginBottom: spacing[10],
  },
  badge: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    marginBottom: spacing[5],
  },
  badgeText: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.xs, 
    fontWeight: typography.fontWeight.bold, 
    textTransform: 'uppercase', 
    letterSpacing: 1.5 
  },
  heroTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize['5xl'], 
    fontWeight: typography.fontWeight.black, 
    letterSpacing: -2, 
    lineHeight: typography.lineHeight.tight, 
    marginBottom: spacing[4],
    textAlign: 'center'
  },
  heroSubtitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.lg, 
    opacity: 0.8, 
    marginBottom: spacing[8], 
    lineHeight: typography.lineHeight.relaxed,
    textAlign: 'center'
  },
  ctaButton: {
    alignSelf: 'center',
    minWidth: layout.touchTarget.comfortable * 3,
  },
  section: { 
    padding: spacing[6], 
    paddingTop: spacing[16],
  },
  sectionTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize['3xl'], 
    fontWeight: typography.fontWeight.bold, 
    letterSpacing: -1,
    marginBottom: spacing[6]
  },
  row: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: spacing[5] 
  },
  seeAll: { 
    color: COLORS.accent, 
    fontWeight: typography.fontWeight.bold, 
    fontSize: typography.fontSize.sm 
  },
  servicesGrid: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  serviceItem: { 
    alignItems: 'center', 
    gap: spacing[2], 
    flex: 1,
    padding: spacing[3],
    backgroundColor: colors.glassMorphism?.background || 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.glassMorphism?.border || 'rgba(204, 197, 185, 0.1)',
  },
  iconBox: { 
    width: layout.touchTarget.min, 
    height: layout.touchTarget.min, 
    borderRadius: borderRadius.lg, 
    backgroundColor: colors.glassMorphism?.medium || 'rgba(255, 252, 242, 0.6)', 
    justifyContent: 'center', 
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  serviceIcon: { 
    fontSize: typography.fontSize['2xl'] 
  },
  serviceName: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.sm, 
    fontWeight: typography.fontWeight.semibold, 
    textAlign: 'center',
    marginBottom: spacing[1],
  },
  serviceDescription: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.xs, 
    textAlign: 'center',
    opacity: 0.8,
  },
  featuredCard: { 
    height: layout.card.large.height, 
    marginBottom: spacing[6],
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    ...shadows.lg,
  },
  emptyCard: { 
    padding: spacing[8], 
    alignItems: 'center',
    backgroundColor: colors.glassMorphism?.background || 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
  },
  emptyText: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.base, 
    textAlign: 'center' 
  },
});
