/**
 * Mobile Home Screen
 * Real API-backed content with stable layout and brand-aligned states.
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  ImageBackground,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ArrowRight, Heart, Home as HomeIcon, MapPin, Search, Sparkles, Star, TrendingUp } from 'lucide-react-native';
import { useTheme } from '../theme/useTheme';
import { designTokens } from '../theme/design-tokens';
import { roomsAPI, experiencesAPI } from '../services/api';

const { width, height } = Dimensions.get('window');
const { colors, spacing, borderRadius, typography, layout } = designTokens;

const getRoomImage = (room) =>
  room?.image_url ||
  room?.cover_image_url ||
  room?.RoomImage?.[0]?.image_url ||
  room?.images?.[0]?.image_url ||
  null;

const getExperienceImage = (experience) =>
  experience?.image_url ||
  experience?.cover_image_url ||
  experience?.images?.[0]?.image_url ||
  null;

function PropertyCard({ item, onPress, style }) {
  const { theme } = useTheme();
  const cardScale = useRef(new Animated.Value(1)).current;
  const image = item.image;

  const pressIn = () => {
    Animated.spring(cardScale, { toValue: 0.98, useNativeDriver: true }).start();
  };

  const pressOut = () => {
    Animated.spring(cardScale, { toValue: 1, useNativeDriver: true }).start();
  };

  const content = (
    <View style={styles.cardOverlay}>
      <View style={styles.cardHeader}>
        <View style={styles.cardBadge}>
          <Sparkles size={12} color={theme.colors.text.inverse} />
          <Text style={styles.cardBadgeText}>Featured</Text>
        </View>
        <View style={styles.favoriteButton}>
          <Heart size={16} color={theme.colors.text.inverse} />
        </View>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.cardMeta}>
          <View style={styles.rating}>
            <Star size={12} color={theme.colors.primary[500]} />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
          <Text style={styles.cardPrice}>{item.price}</Text>
        </View>
        <View style={styles.cardLocation}>
          <MapPin size={12} color={colors.neutral[300]} />
          <Text style={styles.locationText} numberOfLines={1}>{item.location}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <Animated.View style={[styles.cardContainer, { transform: [{ scale: cardScale }] }]}>
      <TouchableOpacity
        style={[styles.propertyCard, style]}
        onPress={() => onPress(item)}
        onPressIn={pressIn}
        onPressOut={pressOut}
        activeOpacity={0.92}
        accessibilityRole="button"
        accessibilityLabel={`Property: ${item.title}`}
      >
        {image ? (
          <ImageBackground source={{ uri: image }} style={styles.cardImage} imageStyle={styles.cardImageRadius}>
            {content}
          </ImageBackground>
        ) : (
          <View style={styles.cardFallback}>{content}</View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

function CategoryCard({ item, onPress }) {
  return (
    <TouchableOpacity
      style={styles.categoryCard}
      onPress={() => onPress(item)}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${item.name} category`}
    >
      <View style={styles.categoryIcon}>
        <HomeIcon size={22} color={colors.primary[500]} />
      </View>
      <Text style={styles.categoryName} numberOfLines={1}>{item.name}</Text>
      <Text style={styles.categoryCount}>{item.count} places</Text>
    </TouchableOpacity>
  );
}

function ExperienceCard({ item }) {
  const image = item.image;
  const content = (
    <View style={styles.experienceOverlay}>
      <View style={styles.experienceBadge}>
        <TrendingUp size={10} color={colors.text.inverse} />
        <Text style={styles.experienceBadgeText}>Popular</Text>
      </View>
      <View style={styles.experienceContent}>
        <Text style={styles.experienceTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.experienceMeta}>
          <Star size={12} color={colors.primary[500]} />
          <Text style={styles.experienceRating}>{item.rating}</Text>
          {item.duration ? <Text style={styles.experienceDuration}>{item.duration}</Text> : null}
          <Text style={styles.experiencePrice}>{item.price}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.experienceItem}>
      {image ? (
        <ImageBackground source={{ uri: image }} style={styles.experienceImage} imageStyle={styles.experienceImageRadius}>
          {content}
        </ImageBackground>
      ) : (
        <View style={styles.experienceFallback}>{content}</View>
      )}
    </View>
  );
}

export default function EnhancedHomeScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [featuredContent, setFeaturedContent] = useState([]);
  const [categories, setCategories] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const heroOpacity = useRef(new Animated.Value(0)).current;
  const contentTranslateY = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(heroOpacity, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.timing(contentTranslateY, { toValue: 0, duration: 360, useNativeDriver: true }),
    ]).start();
  }, [contentTranslateY, heroOpacity]);

  const normalizeRoom = useCallback((room) => ({
    id: room.id,
    title: room.name || room.title || 'Untitled stay',
    image: getRoomImage(room),
    price: `${room.currency || 'KES'} ${Number(room.price_per_night || room.price || 0).toLocaleString()}/night`,
    rating: Number(room.avg_rating || room.rating || 0).toFixed(1),
    location: room.address || room.location || 'Location unavailable',
    category: room.category || room.property_type || room.type || 'Stays',
  }), []);

  const normalizeExperience = useCallback((experience) => ({
    id: experience.id,
    title: experience.title || experience.name || 'Experience',
    image: getExperienceImage(experience),
    price: experience.price ? `${experience.currency || 'KES'} ${Number(experience.price).toLocaleString()}` : 'View price',
    duration: experience.duration_minutes ? `${Math.max(1, Math.round(Number(experience.duration_minutes) / 60))} hr` : '',
    rating: Number(experience.avg_rating || experience.rating || 0).toFixed(1),
  }), []);

  const deriveCategories = useCallback((rooms) => {
    const counts = new Map();
    rooms.forEach((room) => {
      const name = String(room.category || room.property_type || room.type || 'Stays');
      counts.set(name, (counts.get(name) || 0) + 1);
    });

    return Array.from(counts.entries()).slice(0, 6).map(([name, count], index) => ({
      id: `category-${name}-${index}`,
      name,
      count,
    }));
  }, []);

  const loadContent = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    const [roomsResponse, experiencesResponse] = await Promise.allSettled([
      roomsAPI.getFeatured(),
      experiencesAPI.getFeatured(),
    ]);

    const rooms =
      roomsResponse.status === 'fulfilled' && Array.isArray(roomsResponse.value?.data)
        ? roomsResponse.value.data
        : [];
    const experienceRows =
      experiencesResponse.status === 'fulfilled' && Array.isArray(experiencesResponse.value?.data)
        ? experiencesResponse.value.data
        : [];

    setFeaturedContent(rooms.map(normalizeRoom));
    setCategories(deriveCategories(rooms));
    setExperiences(experienceRows.map(normalizeExperience));

    if (roomsResponse.status === 'rejected' && experiencesResponse.status === 'rejected') {
      setLoadError('Content is unavailable. Check your API connection.');
    }

    setLoading(false);
  }, [deriveCategories, normalizeExperience, normalizeRoom]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadContent();
    setRefreshing(false);
  }, [loadContent]);

  const heroImage = featuredContent[0]?.image;
  const hasContent = featuredContent.length > 0 || categories.length > 0 || experiences.length > 0;

  const renderPropertyItem = useCallback(({ item }) => (
    <PropertyCard
      item={item}
      onPress={(room) => navigation.navigate('RoomDetails', { id: room.id })}
      style={styles.featuredListItem}
    />
  ), [navigation]);

  const renderCategoryItem = useCallback(({ item }) => (
    <CategoryCard
      item={item}
      onPress={(category) => navigation.navigate('Explore', { category: category.name })}
    />
  ), [navigation]);

  const renderExperienceItem = useCallback(({ item }) => <ExperienceCard item={item} />, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background.primary }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.background.dark} />

      <Animated.View style={[styles.heroContainer, { opacity: heroOpacity, transform: [{ translateY: contentTranslateY }] }]}>
        {heroImage ? (
          <ImageBackground source={{ uri: heroImage }} style={styles.heroImage} resizeMode="cover">
            <View style={styles.heroOverlay}>{renderHeroContent(navigation)}</View>
          </ImageBackground>
        ) : (
          <View style={[styles.heroImage, styles.heroFallback]}>
            <View style={styles.heroOverlay}>{renderHeroContent(navigation)}</View>
          </View>
        )}
      </Animated.View>

      <FlatList
        data={[{ id: 'content' }]}
        keyExtractor={(item) => item.id}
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
        renderItem={() => (
          <View>
            {loadError ? (
              <View style={styles.inlineNotice}>
                <Text style={styles.inlineNoticeText}>{loadError}</Text>
              </View>
            ) : null}

            {loading ? <LoadingBlocks /> : null}

            {!loading && !hasContent ? (
              <View style={styles.emptyState}>
                <Search size={28} color={colors.primary[500]} />
                <Text style={styles.emptyTitle}>No stays available yet</Text>
                <Text style={styles.emptyText}>Pull to refresh after your backend has published listings.</Text>
              </View>
            ) : null}

            {categories.length > 0 ? (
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
                  keyExtractor={(item) => item.id}
                  numColumns={3}
                  columnWrapperStyle={styles.categoriesGrid}
                  scrollEnabled={false}
                />
              </View>
            ) : null}

            {featuredContent.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Places Guests Love</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Explore')}>
                    <Text style={styles.seeAllText}>See All</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={featuredContent}
                  horizontal
                  keyExtractor={(item) => `featured-${item.id}`}
                  renderItem={renderPropertyItem}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            ) : null}

            {experiences.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Local Experiences</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Experiences')}>
                    <Text style={styles.seeAllText}>See All</Text>
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={experiences}
                  horizontal
                  keyExtractor={(item) => `experience-${item.id}`}
                  renderItem={renderExperienceItem}
                  showsHorizontalScrollIndicator={false}
                />
              </View>
            ) : null}

            <View style={{ paddingBottom: 100 }} />
          </View>
        )}
      />
    </View>
  );
}

function renderHeroContent(navigation) {
  return (
    <View style={styles.heroContent}>
      <View style={styles.heroBadge}>
        <Sparkles size={16} color={colors.text.inverse} />
        <Text style={styles.heroBadgeText}>Discover Your Next Stay</Text>
      </View>
      <Text style={styles.heroTitle} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.7}>
        Stays That Fit Your Plans
      </Text>
      <Text style={styles.heroSubtitle}>Browse unique homes and experiences</Text>

      <TouchableOpacity
        style={styles.heroButton}
        onPress={() => navigation.navigate('Explore')}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Explore properties"
      >
        <Text style={styles.heroButtonText}>Explore</Text>
        <ArrowRight color={colors.text.inverse} size={20} />
      </TouchableOpacity>
    </View>
  );
}

function LoadingBlocks() {
  return (
    <View style={styles.section}>
      <View style={styles.skeletonTitle} />
      <View style={styles.skeletonGrid}>
        {[0, 1, 2, 3, 4, 5].map((item) => <View key={item} style={styles.skeletonCard} />)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroContainer: {
    height: Math.min(560, height * 0.58),
  },
  heroImage: {
    flex: 1,
  },
  heroFallback: {
    backgroundColor: colors.background.dark,
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.46)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing[6],
    paddingTop: spacing[12],
  },
  heroContent: {
    alignItems: 'center',
    maxWidth: width - spacing[8],
    width: '100%',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.full,
    marginBottom: spacing[6],
    maxWidth: '100%',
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
    fontSize: Math.min(42, width * 0.105),
    fontWeight: typography.fontWeight.black,
    letterSpacing: 0,
    lineHeight: Math.min(50, width * 0.125),
    marginBottom: spacing[3],
    textAlign: 'center',
    width: '100%',
  },
  heroSubtitle: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    opacity: 0.9,
    marginBottom: spacing[8],
    lineHeight: 22,
    textAlign: 'center',
    width: '100%',
  },
  heroButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[4],
    borderRadius: borderRadius.full,
    minHeight: layout.touchTarget.lg,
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
  inlineNotice: {
    margin: spacing[6],
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    backgroundColor: colors.semantic.warning[50],
    borderWidth: 1,
    borderColor: colors.semantic.warning[200],
  },
  inlineNoticeText: {
    color: colors.semantic.warning[800],
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing[8],
  },
  emptyTitle: {
    color: colors.text.primary,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing[3],
  },
  emptyText: {
    color: colors.text.secondary,
    fontSize: typography.fontSize.sm,
    marginTop: spacing[2],
    textAlign: 'center',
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
    letterSpacing: 0,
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
  categoryCard: {
    alignItems: 'center',
    flex: 1,
    margin: spacing[1],
    padding: spacing[4],
    backgroundColor: colors.background.secondary,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border.primary,
    minHeight: 132,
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
  cardImageRadius: {
    borderRadius: borderRadius.xl,
  },
  cardFallback: {
    flex: 1,
    backgroundColor: colors.background.dark,
  },
  cardOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.34)',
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
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  cardContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
  },
  cardTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.inverse,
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
    color: colors.text.inverse,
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
    color: colors.neutral[200],
    fontSize: typography.fontSize.sm,
    marginLeft: spacing[1],
    flex: 1,
  },
  featuredListItem: {
    marginHorizontal: spacing[2],
  },
  experienceItem: {
    width: 220,
    marginHorizontal: spacing[2],
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    height: 240,
    backgroundColor: colors.background.dark,
  },
  experienceImage: {
    flex: 1,
  },
  experienceImageRadius: {
    borderRadius: borderRadius.lg,
  },
  experienceFallback: {
    flex: 1,
    backgroundColor: colors.background.dark,
  },
  experienceOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.42)',
    padding: spacing[4],
    justifyContent: 'flex-end',
  },
  experienceBadge: {
    position: 'absolute',
    top: spacing[3],
    right: spacing[3],
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.sm,
  },
  experienceBadgeText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing[1],
  },
  experienceContent: {
    paddingBottom: spacing[2],
  },
  experienceTitle: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing[2],
  },
  experienceMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  experienceRating: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.sm,
    marginLeft: spacing[1],
    marginRight: spacing[3],
  },
  experienceDuration: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.sm,
    marginRight: spacing[3],
  },
  experiencePrice: {
    color: colors.primary[500],
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  skeletonTitle: {
    width: 190,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral[200],
    marginBottom: spacing[5],
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  skeletonCard: {
    width: '31%',
    height: 132,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.neutral[100],
    borderWidth: 1,
    borderColor: colors.border.primary,
    marginBottom: spacing[3],
  },
});
