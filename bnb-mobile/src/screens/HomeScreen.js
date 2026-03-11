/**
 * HomeScreen - Main landing screen for BNB Mobile
 * Refactored for stability and proper rendering - No conditional hooks
 */

import React, { useState, useEffect, useCallback } from 'react';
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
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowRight, Star, MapPin, Heart, Calendar } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// =============================================================================
// THEME CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: '#EB5E28',
  dark: '#252422',
  glass: '#403D39',
};

const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32, full: 9999 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '5xl': 48 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700', black: '900' },
  lineHeight: { tight: 1.25, normal: 1.5, relaxed: 1.625 }
};

// =============================================================================
// TRANSLATIONS
// =============================================================================
const translations = {
  'home.find_next_stay': 'Find Your Next Stay',
  'home.stays_fit_plans': 'Stays That Fit Your Plans',
  'home.browse_unique': 'Browse unique homes and experiences',
  'home.what_we_offer': 'What we offer',
  'home.places_guests_love': 'Places guests love',
  'common.explore': 'Explore',
  'common.see_all': 'See All',
};

// =============================================================================
// MOCK DATA
// =============================================================================
const mockServices = [
  { id: 1, name: 'High-Speed WiFi', icon: '📶', description: 'Stay connected everywhere' },
  { id: 2, name: 'Daily Cleaning', icon: '🧹', description: 'Fresh spaces daily' },
  { id: 3, name: '24/7 Security', icon: '🔒', description: 'Safe & secure stay' },
  { id: 4, name: 'Concierge Service', icon: '🎯', description: 'Personalized help' },
  { id: 5, name: 'Smart Home', icon: '🏠', description: 'Voice-controlled comfort' },
  { id: 6, name: 'Fitness Center', icon: '💪', description: 'Stay active on vacation' }
];

const mockFeaturedContent = [
  { id: 1, title: 'Luxury Villa with Ocean View', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', price: 'From $250/night', rating: 4.8, location: 'Malibu, CA' },
  { id: 2, title: 'Modern Downtown Loft', image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800', price: 'From $180/night', rating: 4.9, location: 'New York, NY' },
  { id: 3, title: 'Cozy Mountain Cabin', image: 'https://images.unsplash.com/photo-1518780664697-55e3ddd9c728?w=800', price: 'From $120/night', rating: 4.7, location: 'Aspen, CO' }
];

const mockCategories = [
  { id: 1, name: 'Beachfront', icon: '🏖️', count: 234 },
  { id: 2, name: 'Mountain', icon: '🏔️', count: 189 },
  { id: 3, name: 'City Center', icon: '🏙️', count: 412 },
  { id: 4, name: 'Countryside', icon: '🌾', count: 156 },
  { id: 5, name: 'Luxury', icon: '💎', count: 98 },
  { id: 6, name: 'Budget', icon: '💰', count: 267 }
];

const mockExperiences = [
  { id: 1, title: 'Sunset Yoga Session', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400', price: '$45', duration: '2 hours', rating: 4.9 },
  { id: 2, title: 'Local Food Tour', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', price: '$65', duration: '3 hours', rating: 4.8 },
  { id: 3, title: 'Photography Workshop', image: 'https://images.unsplash.com/photo-1534215994763-1d1e05a7fc4c?w=400', price: '$85', duration: '4 hours', rating: 5.0 }
];

// =============================================================================
// COMPONENTS
// =============================================================================
function FallbackImageCard({ title, price, rating, onPress, style }) {
  return (
    <TouchableOpacity style={[styles.fallbackCard, style]} onPress={onPress} activeOpacity={0.9}>
      <View style={[styles.fallbackCardImage, { backgroundColor: 'rgba(64, 61, 57, 0.3)' }]}>
        <View style={styles.fallbackCardContent}>
          <Text style={styles.fallbackCardTitle}>{title}</Text>
          <View style={styles.fallbackCardMeta}>
            <Star color={COLORS.accent} size={14} />
            <Text style={styles.fallbackCardRating}>{rating}</Text>
            <Text style={styles.fallbackCardPrice}>{price}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function FallbackButton({ title, onPress, icon }) {
  return (
    <TouchableOpacity style={styles.fallbackButton} onPress={onPress} activeOpacity={0.8}>
      <Text style={styles.fallbackButtonText}>{title}</Text>
      {icon}
    </TouchableOpacity>
  );
}

function FallbackCard({ title, image, price, rating, onPress }) {
  return (
    <TouchableOpacity style={styles.fallbackCard} onPress={onPress} activeOpacity={0.9}>
      <ImageBackground source={{ uri: image }} style={styles.fallbackCardImage} imageStyle={{ borderRadius: borderRadius.xl }}>
        <View style={styles.fallbackCardOverlay}>
          <View style={styles.fallbackCardBadge}>
            <Text style={styles.fallbackCardBadgeText}>Featured</Text>
          </View>
          <View style={styles.fallbackCardContent}>
            <Text style={styles.fallbackCardTitle}>{title}</Text>
            <View style={styles.fallbackCardMeta}>
              <Star color={COLORS.accent} size={14} />
              <Text style={styles.fallbackCardRating}>{rating}</Text>
              <Text style={styles.fallbackCardPrice}>{price}</Text>
            </View>
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function HomeScreen() {
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  // State hooks - always called in same order
  const [services, setServices] = useState(mockServices);
  const [featuredContent, setFeaturedContent] = useState(mockFeaturedContent);
  const [categories, setCategories] = useState(mockCategories);
  const [experiences, setExperiences] = useState(mockExperiences);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState(new Set());
  const [heroImageError, setHeroImageError] = useState(false);

  // Translation function
  const t = (key) => translations[key] || key;

  // Fetch content
  useEffect(() => {
    const fetchContent = async () => {
      try {
        let contentService = null;
        try {
          contentService = require('../services/contentService.safe').contentService;
        } catch (e) {}

        if (contentService) {
          const [servicesResponse, featuredResponse] = await Promise.all([
            contentService.getServices(),
            contentService.getFeaturedContent()
          ]);
          if (servicesResponse?.data) setServices(servicesResponse.data);
          if (featuredResponse?.data?.featured || featuredResponse?.data) {
            setFeaturedContent(featuredResponse.data.featured || featuredResponse.data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch content:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const handleImageError = useCallback((imageId) => {
    setImageErrors(prev => new Set(prev).add(imageId));
  }, []);

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity style={styles.categoryItem} onPress={() => navigation?.navigate('Explore', { category: item.name })} activeOpacity={0.8}>
      <View style={styles.categoryIcon}>
        <Text style={styles.categoryIconText}>{item.icon}</Text>
      </View>
      <Text style={styles.categoryName}>{item.name}</Text>
      <Text style={styles.categoryCount}>{item.count} places</Text>
    </TouchableOpacity>
  );

  const renderExperienceItem = ({ item }) => {
    const hasError = imageErrors.has(`exp-${item.id}`);
    
    if (hasError) {
      return (
        <TouchableOpacity style={styles.experienceItem} onPress={() => navigation?.navigate('ExperienceDetails', { id: item.id })} activeOpacity={0.9}>
          <View style={[styles.experienceImage, { justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={{ color: COLORS.silver, fontSize: 12, textAlign: 'center' }}>Image unavailable</Text>
            <View style={styles.experienceContent}>
              <Text style={styles.experienceTitle}>{item.title}</Text>
              <View style={styles.experienceMeta}>
                <Star color={COLORS.accent} size={12} />
                <Text style={styles.experienceRating}>{item.rating}</Text>
                <Text style={styles.experienceDuration}>{item.duration}</Text>
                <Text style={styles.experiencePrice}>{item.price}</Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity style={styles.experienceItem} onPress={() => navigation?.navigate('ExperienceDetails', { id: item.id })} activeOpacity={0.9}>
        <View style={styles.experienceImage}>
          <ImageBackground 
            source={{ uri: item.image }} 
            style={styles.experienceImageBg} 
            imageStyle={{ borderRadius: borderRadius.lg }}
            onError={() => handleImageError(`exp-${item.id}`)}
          >
            <View style={styles.experienceOverlay}>
              <View style={styles.experienceBadge}>
                <Text style={styles.experienceBadgeText}>Popular</Text>
              </View>
              <View style={styles.experienceContent}>
                <Text style={styles.experienceTitle}>{item.title}</Text>
                <View style={styles.experienceMeta}>
                  <Star color={COLORS.accent} size={12} />
                  <Text style={styles.experienceRating}>{item.rating}</Text>
                  <Text style={styles.experienceDuration}>{item.duration}</Text>
                  <Text style={styles.experiencePrice}>{item.price}</Text>
                </View>
              </View>
            </View>
          </ImageBackground>
        </View>
      </TouchableOpacity>
    );
  };

  const renderServiceItem = ({ item }) => (
    <View style={styles.serviceItem}>
      <View style={styles.iconBox}>
        <Text style={styles.serviceIcon}>{item.icon}</Text>
      </View>
      <Text style={styles.serviceName}>{item.name}</Text>
      {item.description && <Text style={styles.serviceDescription}>{item.description}</Text>}
    </View>
  );

  const renderFeaturedList = () => {
    if (!featuredContent || featuredContent.length === 0) {
      return <View style={styles.emptyCard}><Text style={styles.emptyText}>No featured content available yet.</Text></View>;
    }

    let CardComponent = null;
    try {
      CardComponent = require('../components/ui/Card').default;
    } catch (e) {}

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredListContainer}>
        {featuredContent.map((item) => {
          if (CardComponent) {
            return (
              <CardComponent
                key={item.id}
                variant="elevated"
                size="medium"
                image={item.image}
                imagePosition="background"
                title={item.title}
                subtitle={`${item.rating != null && !isNaN(Number(item.rating)) ? Number(item.rating).toFixed(1) : '4.8'} · ${item.location || 'Guest favorite'}`}
                badge="Featured"
                price={item.price || 'From $250'}
                onPress={() => navigation?.navigate('RoomDetails', { id: item.id || 1 })}
                style={styles.featuredListItem}
              />
            );
          }

          return (
            <FallbackCard 
              key={item.id}
              title={item.title} 
              image={item.image}
              price={item.price} 
              rating={item.rating} 
              onPress={() => navigation?.navigate('RoomDetails', { id: item.id || 1 })} 
              style={styles.featuredListItem}
            />
          );
        })}
      </ScrollView>
    );
  };

  const renderCTAButton = () => {
    let ButtonComponent = null;
    try {
      ButtonComponent = require('../components/ui/Button').default;
    } catch (e) {}

    if (ButtonComponent) {
      return (
        <ButtonComponent
          title={t('common.explore')}
          icon={<ArrowRight color={COLORS.cream} size={20} />}
          variant="primary"
          size="large"
          onPress={() => navigation?.navigate('Explore')}
          style={styles.ctaButton}
        />
      );
    }
    return <FallbackButton title={t('common.explore')} onPress={() => navigation?.navigate('Explore')} icon={<ArrowRight color={COLORS.cream} size={20} />} />;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />}>
      {/* Hero Section */}
      {heroImageError ? (
        <View style={[styles.hero, { backgroundColor: COLORS.glass }]}>
          <View style={styles.heroOverlay}>
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>{t('home.find_next_stay')}</Text>
              </View>
              <Text style={styles.heroTitle}>{t('home.stays_fit_plans')}</Text>
              <Text style={styles.heroSubtitle}>{t('home.browse_unique')}</Text>
              {renderCTAButton()}
            </View>
          </View>
        </View>
      ) : (
        <ImageBackground 
          source={{ uri: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800' }} 
          style={styles.hero} 
          resizeMode="cover"
          onError={() => setHeroImageError(true)}
        >
          <View style={styles.heroOverlay}>
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>{t('home.find_next_stay')}</Text>
              </View>
              <Text style={styles.heroTitle}>{t('home.stays_fit_plans')}</Text>
              <Text style={styles.heroSubtitle}>{t('home.browse_unique')}</Text>
              {renderCTAButton()}
            </View>
          </View>
        </ImageBackground>
      )}

      {/* Categories Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Explore by Category</Text>
          <TouchableOpacity onPress={() => navigation?.navigate('Explore')}>
            <Text style={styles.seeAllText}>{t('common.see_all')}</Text>
          </TouchableOpacity>
        </View>
        <FlatList 
          data={categories} 
          renderItem={renderCategoryItem} 
          keyExtractor={(item) => item.id?.toString()} 
          numColumns={3} 
          columnWrapperStyle={styles.categoriesGrid} 
          scrollEnabled={false} 
        />
      </View>

      {/* Featured Properties */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t('home.places_guests_love')}</Text>
          <TouchableOpacity onPress={() => navigation?.navigate('Explore')}>
            <Text style={styles.seeAllText}>{t('common.see_all')}</Text>
          </TouchableOpacity>
        </View>
        {renderFeaturedList()}
      </View>

      {/* Services Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('home.what_we_offer')}</Text>
        <FlatList data={services} renderItem={renderServiceItem} keyExtractor={(item) => item.id?.toString()} numColumns={2} columnWrapperStyle={styles.servicesGrid} scrollEnabled={false} />
      </View>

      {/* Experiences Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Local Experiences</Text>
          <TouchableOpacity onPress={() => navigation?.navigate('Experiences')}>
            <Text style={styles.seeAllText}>{t('common.see_all')}</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.experiencesListContainer}>
          {experiences.map((item) => {
            const hasError = imageErrors.has(`exp-card-${item.id}`);
            
            if (hasError) {
              return (
                <TouchableOpacity key={item.id} style={styles.experienceCard} onPress={() => navigation?.navigate('ExperienceDetails', { id: item.id })} activeOpacity={0.9}>
                  <View style={[styles.experienceCardImage, { justifyContent: 'center', alignItems: 'center', padding: 16 }]}>
                    <Text style={{ color: COLORS.silver, fontSize: 12, textAlign: 'center' }}>Image unavailable</Text>
                    <View style={styles.experienceCardOverlay}>
                      <Text style={styles.experienceCardTitle}>{item.title}</Text>
                      <View style={styles.experienceCardMeta}>
                        <Star color={COLORS.accent} size={12} />
                        <Text style={styles.experienceCardRating}>{item.rating}</Text>
                        <Text style={styles.experienceCardDuration}>{item.duration}</Text>
                        <Text style={styles.experienceCardPrice}>{item.price}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            }

            return (
              <TouchableOpacity key={item.id} style={styles.experienceCard} onPress={() => navigation?.navigate('ExperienceDetails', { id: item.id })} activeOpacity={0.9}>
                <View style={styles.experienceCardImage}>
                  <ImageBackground 
                    source={{ uri: item.image }} 
                    style={styles.experienceCardImageBg} 
                    imageStyle={{ borderRadius: borderRadius.lg }}
                    onError={() => handleImageError(`exp-card-${item.id}`)}
                  >
                    <View style={styles.experienceCardOverlay}>
                      <Text style={styles.experienceCardTitle}>{item.title}</Text>
                      <View style={styles.experienceCardMeta}>
                        <Star color={COLORS.accent} size={12} />
                        <Text style={styles.experienceCardRating}>{item.rating}</Text>
                        <Text style={styles.experienceCardDuration}>{item.duration}</Text>
                        <Text style={styles.experienceCardPrice}>{item.price}</Text>
                      </View>
                    </View>
                  </ImageBackground>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Bottom padding */}
      <View style={{ paddingBottom: 100 }} />
    </ScrollView>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  loadingText: { marginTop: 16, color: COLORS.silver, fontSize: 16 },
  hero: { width, height: height * 0.65 },
  heroOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.45)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  heroContent: { alignItems: 'center', maxWidth: width * 0.90, paddingHorizontal: 20, paddingBottom: 40 },
  heroBadge: { backgroundColor: COLORS.accent, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 9999, marginBottom: 32 },
  heroBadgeText: { color: COLORS.cream, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1.5 },
  heroTitle: { color: COLORS.cream, fontSize: 38, fontWeight: '900', letterSpacing: -1, lineHeight: 1.2, marginBottom: 24, textAlign: 'center' },
  heroSubtitle: { color: COLORS.cream, fontSize: 16, opacity: 0.9, marginBottom: 48, lineHeight: 1.5, textAlign: 'center', paddingHorizontal: 20 },
  ctaButton: { minWidth: 180 },
  fallbackButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.accent, paddingVertical: 16, paddingHorizontal: 24, borderRadius: 16, minWidth: 180 },
  fallbackButtonText: { color: COLORS.cream, fontSize: 16, fontWeight: '600', marginRight: 8 },
  section: { padding: 24, paddingTop: 32 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { color: COLORS.cream, fontSize: 24, fontWeight: '700', letterSpacing: -0.5, marginBottom: 20 },
  seeAllText: { color: COLORS.accent, fontWeight: '600', fontSize: 14 },
  servicesGrid: { justifyContent: 'space-between', marginBottom: 12 },
  categoriesGrid: { justifyContent: 'space-between', marginBottom: 12 },
  serviceItem: { alignItems: 'center', flex: 1, margin: 8, padding: 16, backgroundColor: 'rgba(64, 61, 57, 0.65)', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(204, 197, 185, 0.1)' },
  categoryItem: { alignItems: 'center', flex: 1, margin: 6, padding: 12, backgroundColor: 'rgba(64, 61, 57, 0.65)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(204, 197, 185, 0.1)' },
  categoryIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(235, 94, 40, 0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  categoryIconText: { fontSize: 20 },
  categoryName: { color: COLORS.cream, fontSize: 13, fontWeight: '600', textAlign: 'center', marginBottom: 4 },
  categoryCount: { color: COLORS.silver, fontSize: 11, textAlign: 'center', opacity: 0.8 },
  featuredListContainer: { paddingHorizontal: 4 },
  featuredListItem: { width: 280, marginHorizontal: 8 },
  experiencesListContainer: { paddingHorizontal: 4 },
  experienceCard: { width: 200, marginHorizontal: 8, borderRadius: borderRadius.lg, overflow: 'hidden' },
  experienceCardImage: { height: 120, backgroundColor: 'rgba(64, 61, 57, 0.3)' },
  experienceCardImageBg: { flex: 1, justifyContent: 'flex-end' },
  experienceCardOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)', padding: 12, justifyContent: 'flex-end' },
  experienceCardTitle: { color: COLORS.cream, fontSize: 14, fontWeight: '700', marginBottom: 6 },
  experienceCardMeta: { flexDirection: 'row', alignItems: 'center' },
  experienceCardRating: { color: COLORS.cream, fontSize: 11, marginLeft: 4, marginRight: 8 },
  experienceCardDuration: { color: COLORS.cream, fontSize: 11, marginRight: 8, opacity: 0.8 },
  experienceCardPrice: { color: COLORS.cream, fontSize: 12, fontWeight: '600' },
  // Experience item styles
  experienceItem: { width: 200, marginHorizontal: 8, borderRadius: borderRadius.lg, overflow: 'hidden', height: 200 },
  experienceImage: { flex: 1, backgroundColor: 'rgba(64, 61, 57, 0.3)' },
  experienceImageBg: { flex: 1, justifyContent: 'flex-end' },
  experienceOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)', padding: 16, justifyContent: 'flex-end' },
  experienceBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: COLORS.accent, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  experienceBadgeText: { color: COLORS.cream, fontSize: 10, fontWeight: '600' },
  experienceContent: { paddingBottom: 8 },
  experienceTitle: { color: COLORS.cream, fontSize: 16, fontWeight: '700', marginBottom: 8 },
  experienceMeta: { flexDirection: 'row', alignItems: 'center' },
  experienceRating: { color: COLORS.cream, fontSize: 12, marginLeft: 4, marginRight: 12 },
  experienceDuration: { color: COLORS.cream, fontSize: 12, marginRight: 12, opacity: 0.8 },
  experiencePrice: { color: COLORS.cream, fontSize: 14, fontWeight: '600' },
  iconBox: { width: 44, height: 44, borderRadius: 16, backgroundColor: 'rgba(255, 252, 242, 0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  serviceIcon: { fontSize: 24 },
  serviceName: { color: COLORS.cream, fontSize: 14, fontWeight: '600', textAlign: 'center', marginBottom: 4 },
  serviceDescription: { color: COLORS.silver, fontSize: 12, textAlign: 'center', opacity: 0.8 },
  featuredCard: { height: 300, marginBottom: 24, borderRadius: 32, overflow: 'hidden' },
  fallbackCard: { height: 300, borderRadius: 32, overflow: 'hidden' },
  fallbackCardImage: { flex: 1, justifyContent: 'flex-end' },
  fallbackCardOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)', padding: 16, justifyContent: 'flex-end' },
  fallbackCardBadge: { position: 'absolute', top: 12, right: 12, backgroundColor: COLORS.accent, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 4 },
  fallbackCardBadgeText: { color: COLORS.cream, fontSize: 12, fontWeight: '600' },
  fallbackCardContent: { paddingTop: 16 },
  fallbackCardTitle: { color: COLORS.cream, fontSize: 20, fontWeight: '700', marginBottom: 8 },
  fallbackCardMeta: { flexDirection: 'row', alignItems: 'center' },
  fallbackCardRating: { color: COLORS.cream, fontSize: 14, marginLeft: 4, marginRight: 16 },
  fallbackCardPrice: { color: COLORS.cream, fontSize: 16, fontWeight: '600' },
  emptyCard: { padding: 32, alignItems: 'center', backgroundColor: 'rgba(64, 61, 57, 0.65)', borderRadius: 24 },
  emptyText: { color: COLORS.silver, fontSize: 16, textAlign: 'center' },
});