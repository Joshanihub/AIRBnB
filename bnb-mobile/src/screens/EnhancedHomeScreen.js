/**
 * Enhanced HomeScreen - World-Class Mobile UX
 * Modern design, smooth animations, and accessibility
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Dimensions,
  RefreshControl,
  TouchableOpacity,
  ImageBackground,
  Animated,
  StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { 
  ArrowRight, 
  Star, 
  MapPin, 
  Heart, 
  Calendar,
  Search,
  Filter,
  Sparkles,
  TrendingUp,
  Users,
  Home as HomeIcon
} from 'lucide-react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../theme/useTheme';
import { useAnimation } from '../hooks/useAnimation';
import { designTokens } from '../theme/design-tokens';

const { width, height } = Dimensions.get('window');
const { colors, spacing, borderRadius, typography, layout } = designTokens;

// =============================================================================
// ENHANCED CARD COMPONENTS
// =============================================================================
function EnhancedPropertyCard({ item, onPress, style }) {
  const { theme } = useTheme();
  const { scaleIn } = useAnimation();
  
  const cardScale = scaleIn();

  return (
    <Animated.View style={[styles.cardContainer, { transform: [{ scale: cardScale }] }]}>
      <TouchableOpacity 
        style={[styles.propertyCard, style]}
        onPress={() => onPress(item)}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`Property: ${item.title}`}
        accessibilityHint={`Price: ${item.price}, Rating: ${item.rating}`}
      >
        <ImageBackground 
          source={{ uri: item.image || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800' }} 
          style={styles.cardImage}
          imageStyle={{ borderRadius: borderRadius.lg }}
        >
          <BlurView 
            style={styles.cardBlur}
            blurType="light"
            blurAmount={20}
            reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.3)"
          >
            <View style={styles.cardOverlay}>
              <View style={styles.cardHeader}>
                <View style={styles.cardBadge}>
                  <Sparkles size={12} color={theme.colors.text.inverse} />
                  <Text style={styles.cardBadgeText}>Featured</Text>
                </View>
                <TouchableOpacity style={styles.favoriteButton}>
                  <Heart size={16} color={theme.colors.text.inverse} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <View style={styles.cardMeta}>
                  <View style={styles.rating}>
                    <Star size={12} color={theme.colors.primary[500]} />
                    <Text style={styles.ratingText}>{item.rating}</Text>
                  </View>
                  <Text style={styles.cardPrice}>{item.price}</Text>
                </View>
                <View style={styles.cardLocation}>
                  <MapPin size={12} color={theme.colors.text.secondary} />
                  <Text style={styles.locationText}>{item.location}</Text>
                </View>
              </View>
            </View>
          </BlurView>
        </ImageBackground>
      </TouchableOpacity>
    </Animated.View>
  );
}

function EnhancedCategoryCard({ item, onPress }) {
  const { theme } = useTheme();
  const { scaleIn } = useAnimation();
  
  const cardScale = scaleIn();

  return (
    <Animated.View style={[styles.categoryCardContainer, { transform: [{ scale: cardScale }] }]}>
      <TouchableOpacity 
        style={styles.categoryCard}
        onPress={() => onPress(item)}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={`${item.name} category`}
      >
        <View style={styles.categoryIcon}>
          <Text style={styles.categoryIconText}>{item.icon}</Text>
        </View>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categoryCount}>{item.count} places</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function EnhancedServiceCard({ item }) {
  const { theme } = useTheme();
  const { scaleIn } = useAnimation();
  
  const cardScale = scaleIn();

  return (
    <Animated.View style={[styles.serviceCardContainer, { transform: [{ scale: cardScale }] }]}>
      <View style={styles.serviceCard}>
        <View style={styles.serviceIcon}>
          <Text style={styles.serviceIconText}>{item.icon}</Text>
        </View>
        <Text style={styles.serviceName}>{item.name}</Text>
        <Text style={styles.serviceDescription}>{item.description}</Text>
      </View>
    </Animated.View>
  );
}

// =============================================================================
// MAIN HOME SCREEN COMPONENT
// =============================================================================
export default function EnhancedHomeScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const { fadeIn, slideInRight } = useAnimation();
  
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [featuredContent, setFeaturedContent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [experiences, setExperiences] = useState([]);

  // Animation values
  const heroOpacity = fadeIn();
  const contentTranslateY = slideInRight();

  // Start animations on mount
  useEffect(() => {
    heroOpacity.start();
    contentTranslateY.start();
  }, [heroOpacity, contentTranslateY]);

  // Mock data (in production, this would come from API)
  const mockServices = useMemo(() => [
    { id: 1, name: 'High-Speed WiFi', icon: '📶', description: 'Stay connected everywhere' },
    { id: 2, name: 'Daily Cleaning', icon: '🧹', description: 'Fresh spaces daily' },
    { id: 3, name: '24/7 Security', icon: '🔒', description: 'Safe & secure stay' },
    { id: 4, name: 'Concierge Service', icon: '🎯', description: 'Personalized help' },
    { id: 5, name: 'Smart Home', icon: '🏠', description: 'Voice-controlled comfort' },
    { id: 6, name: 'Fitness Center', icon: '💪', description: 'Stay active on vacation' }
  ], []);

  const mockFeaturedContent = useMemo(() => [
    { 
      id: 1, 
      title: 'Luxury Villa with Ocean View', 
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 
      price: 'From $250/night', 
      rating: 4.8, 
      location: 'Malibu, CA' 
    },
    { 
      id: 2, 
      title: 'Modern Downtown Loft', 
      image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800', 
      price: 'From $180/night', 
      rating: 4.9, 
      location: 'New York, NY' 
    },
    { 
      id: 3, 
      title: 'Cozy Mountain Cabin', 
      image: 'https://images.unsplash.com/photo-1518780664697-55e3ddd9c728?w=800', 
      price: 'From $120/night', 
      rating: 4.7, 
      location: 'Aspen, CO' 
    }
  ], []);

  const mockCategories = useMemo(() => [
    { id: 1, name: 'Beachfront', icon: '🏖️', count: 234 },
    { id: 2, name: 'Mountain', icon: '🏔️', count: 189 },
    { id: 3, name: 'City Center', icon: '🏙️', count: 412 },
    { id: 4, name: 'Countryside', icon: '🌾', count: 156 },
    { id: 5, name: 'Luxury', icon: '💎', count: 98 },
    { id: 6, name: 'Budget', icon: '💰', count: 267 }
  ], []);

  const mockExperiences = useMemo(() => [
    { 
      id: 1, 
      title: 'Sunset Yoga Session', 
      image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400', 
      price: '$45', 
      duration: '2 hours', 
      rating: 4.9 
    },
    { 
      id: 2, 
      title: 'Local Food Tour', 
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', 
      price: '$65', 
      duration: '3 hours', 
      rating: 4.8 
    },
    { 
      id: 3, 
      title: 'Photography Workshop', 
      image: 'https://images.unsplash.com/photo-1534215994763-1d1e05a7fc4c?w=400', 
      price: '$85', 
      duration: '4 hours', 
      rating: 5.0 
    }
  ], []);

  // Load content
  useEffect(() => {
    const loadContent = async () => {
      try {
        // Simulate API loading
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setServices(mockServices);
        setFeaturedContent(mockFeaturedContent);
        setCategories(mockCategories);
        setExperiences(mockExperiences);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load content:', error);
        setLoading(false);
      }
    };

    loadContent();
  }, [mockServices, mockFeaturedContent, mockCategories, mockExperiences]);

  // Pull to refresh (simplified)
  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  // Render functions
  const renderPropertyItem = useCallback(({ item }) => (
    <EnhancedPropertyCard
      key={item.id}
      item={item}
      onPress={(item) => navigation.navigate('RoomDetails', { id: item.id })}
      style={styles.featuredListItem}
    />
  ), [navigation]);

  const renderCategoryItem = useCallback(({ item }) => (
    <EnhancedCategoryCard
      key={item.id}
      item={item}
      onPress={(item) => navigation.navigate('Explore', { category: item.name })}
    />
  ), [navigation]);

  const renderServiceItem = useCallback(({ item }) => (
    <EnhancedServiceCard
      key={item.id}
      item={item}
    />
  ), []);

  const renderExperienceItem = useCallback(({ item }) => (
    <View style={styles.experienceItem}>
      <ImageBackground 
        source={{ uri: item.image || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=400' }} 
        style={styles.experienceImage}
        imageStyle={{ borderRadius: borderRadius.lg }}
      >
        <View style={styles.experienceOverlay}>
          <View style={styles.experienceBadge}>
            <TrendingUp size={10} color={theme.colors.text.inverse} />
            <Text style={styles.experienceBadgeText}>Popular</Text>
          </View>
          <View style={styles.experienceContent}>
            <Text style={styles.experienceTitle}>{item.title}</Text>
            <View style={styles.experienceMeta}>
              <Star size={12} color={theme.colors.primary[500]} />
              <Text style={styles.experienceRating}>{item.rating}</Text>
              <Text style={styles.experienceDuration}>{item.duration}</Text>
              <Text style={styles.experiencePrice}>{item.price}</Text>
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  ), [theme]);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background.primary }]}>
        <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.dark} />
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.text.secondary }]}>
            Loading amazing experiences...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background.primary }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.dark} />
      
      <Animated.View 
        style={[
          styles.heroContainer,
          {
            opacity: heroOpacity.value,
            transform: [{ translateY: contentTranslateY.value }],
          }
        ]}
      >
        <ImageBackground 
          source={{ uri: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800' }} 
          style={styles.heroImage}
          resizeMode="cover"
        >
          <BlurView 
            style={styles.heroBlur}
            blurType="light"
            blurAmount={10}
            reducedTransparencyFallbackColor="rgba(0, 0, 0, 0.4)"
          >
            <View style={styles.heroOverlay}>
              <View style={styles.heroContent}>
                <View style={styles.heroBadge}>
                  <Sparkles size={16} color={theme.colors.text.inverse} />
                  <Text style={styles.heroBadgeText}>Discover Your Next Stay</Text>
                </View>
                <Text style={styles.heroTitle}>Stays That Fit Your Plans</Text>
                <Text style={styles.heroSubtitle}>Browse unique homes and experiences</Text>
                
                <TouchableOpacity 
                  style={styles.heroButton}
                  onPress={() => navigation.navigate('Explore')}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Explore properties"
                >
                  <Text style={styles.heroButtonText}>Explore</Text>
                  <ArrowRight color={theme.colors.text.inverse} size={20} />
                </TouchableOpacity>
              </View>
            </View>
          </BlurView>
        </ImageBackground>
      </Animated.View>

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary[500]}
            colors={[theme.colors.primary[500]]}
          />
        }
      >
        {/* Categories Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Explore by Category</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
              <Text style={styles.seeAllText}>See All</Text>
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
            <Text style={styles.sectionTitle}>Places Guests Love</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {featuredContent.map((item) => renderPropertyItem({ item }))}
          </ScrollView>
        </View>

        {/* Services Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What We Offer</Text>
          <FlatList 
            data={services} 
            renderItem={renderServiceItem} 
            keyExtractor={(item) => item.id?.toString()} 
            numColumns={2} 
            columnWrapperStyle={styles.servicesGrid} 
            scrollEnabled={false} 
          />
        </View>

        {/* Experiences Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Local Experiences</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Experiences')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {experiences.map((item) => renderExperienceItem({ item }))}
          </ScrollView>
        </View>

        {/* Bottom padding */}
        <View style={{ paddingBottom: 100 }} />
      </ScrollView>
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.medium,
  },
  heroContainer: {
    height: height * 0.65,
  },
  heroImage: {
    flex: 1,
  },
  heroBlur: {
    flex: 1,
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
  },
  heroContent: {
    alignItems: 'center',
    maxWidth: width * 0.9,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    marginBottom: spacing[8],
  },
  heroBadgeText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing[2],
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    color: colors.text.inverse,
    fontSize: typography.fontSize['5xl'],
    fontWeight: typography.fontWeight.black,
    letterSpacing: -1,
    lineHeight: 1.2,
    marginBottom: spacing[6],
    textAlign: 'center',
  },
  heroSubtitle: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    opacity: 0.9,
    marginBottom: spacing[12],
    lineHeight: 1.5,
    textAlign: 'center',
    paddingHorizontal: spacing[4],
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.full,
    minWidth: 180,
  },
  heroButtonText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginRight: spacing[2],
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: spacing[6],
    paddingTop: spacing[8],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[5],
  },
  sectionTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    letterSpacing: -0.5,
  },
  seeAllText: {
    color: colors.primary[500],
    fontWeight: typography.fontWeight.semibold,
    fontSize: typography.fontSize.sm,
  },
  categoriesGrid: {
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  servicesGrid: {
    justifyContent: 'space-between',
    marginBottom: spacing[3],
  },
  // Card styles
  cardContainer: {
    marginBottom: spacing[4],
  },
  propertyCard: {
    height: layout.card.medium.height,
    width: layout.card.medium.width,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    backgroundColor: colors.background.secondary,
  },
  cardImage: {
    flex: 1,
  },
  cardBlur: {
    flex: 1,
  },
  cardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'flex-end',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'absolute',
    top: spacing[4],
    left: spacing[4],
    right: spacing[4],
  },
  cardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.sm,
  },
  cardBadgeText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing[1],
    textTransform: 'uppercase',
  },
  favoriteButton: {
    width: layout.touchTarget.min,
    height: layout.touchTarget.min,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  cardContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
  cardTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing[2],
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    color: colors.text.primary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    marginLeft: spacing[1],
  },
  cardPrice: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.primary[500],
  },
  cardLocation: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    color: colors.text.secondary,
    fontSize: typography.fontSize.sm,
    marginLeft: spacing[1],
  },
  featuredListItem: {
    width: layout.card.medium.width,
    marginHorizontal: spacing[2],
  },
  // Category styles
  categoryCardContainer: {
    marginBottom: spacing[3],
  },
  categoryCard: {
    alignItems: 'center',
    flex: 1,
    margin: spacing[1],
    padding: spacing[4],
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  categoryIcon: {
    width: layout.touchTarget.min,
    height: layout.touchTarget.min,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  categoryIconText: {
    fontSize: 24,
  },
  categoryName: {
    color: colors.text.primary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    textAlign: 'center',
    marginBottom: spacing[1],
  },
  categoryCount: {
    color: colors.text.secondary,
    fontSize: typography.fontSize.xs,
    textAlign: 'center',
  },
  // Service styles
  serviceCardContainer: {
    marginBottom: spacing[3],
  },
  serviceCard: {
    alignItems: 'center',
    flex: 1,
    margin: spacing[2],
    padding: spacing[4],
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  serviceIcon: {
    width: layout.touchTarget.min,
    height: layout.touchTarget.min,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  serviceIconText: {
    fontSize: 24,
  },
  serviceName: {
    color: colors.text.primary,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  serviceDescription: {
    color: colors.text.secondary,
    fontSize: typography.fontSize.xs,
    textAlign: 'center',
  },
  // Experience styles
  experienceItem: {
    width: 200,
    marginHorizontal: spacing[2],
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    height: 240,
  },
  experienceImage: {
    flex: 1,
  },
  experienceOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: spacing[4],
    justifyContent: 'flex-end',
  },
  experienceBadge: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.sm,
  },
  experienceBadgeText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  experienceContent: {
    paddingBottom: spacing[2],
  },
  experienceTitle: {
    color: colors.text.primary,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing[2],
  },
  experienceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  experienceRating: {
    color: colors.text.primary,
    fontSize: typography.fontSize.sm,
    marginLeft: spacing[1],
    marginRight: spacing[3],
  },
  experienceDuration: {
    color: colors.text.primary,
    fontSize: typography.fontSize.sm,
    marginRight: spacing[3],
  },
  experiencePrice: {
    color: colors.primary,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
});
