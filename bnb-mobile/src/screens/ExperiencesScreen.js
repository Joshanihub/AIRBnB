/**
 * ExperiencesScreen - Browse experiences/adventures
 * Refactored for stability
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { Compass, MapPin, Star, Clock, Filter } from 'lucide-react-native';
import { experienceService } from '../services/experienceService';

const { width } = Dimensions.get('window');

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

const spacing = { 2: 8, 3: 12, 4: 16, 5: 20, 6: 24 };
const borderRadius = { lg: 16, xl: 24 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20 },
  fontWeight: { medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// MOCK DATA
// =============================================================================
const mockExperiences = [
  {
    id: 1,
    title: 'Sunset Sailing Adventure',
    location: 'San Diego, CA',
    duration: '3 hours',
    price: 125,
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1500514966906-fe245eea9344?w=400',
  },
  {
    id: 2,
    title: 'Mountain Hiking Tour',
    location: 'Denver, CO',
    duration: '5 hours',
    price: 85,
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400',
  },
  {
    id: 3,
    title: 'Wine Tasting Experience',
    location: 'Napa Valley, CA',
    duration: '4 hours',
    price: 150,
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400',
  },
];

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function ExperiencesScreen({ navigation }) {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadExperiences = async () => {
    try {
      setError(null);
      const response = await experienceService.getAll();
      const experiencesData = response.data?.experiences || response.data || [];
      setExperiences(Array.isArray(experiencesData) ? experiencesData : []);
    } catch (err) {
      console.error('Failed to load experiences:', err);
      setError('Failed to load experiences');
      // Fallback to mock data if API fails
      setExperiences(mockExperiences);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadExperiences();
  };

  const renderExperienceItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.experienceCard}
      onPress={() => navigation?.navigate('ExperienceDetails', { id: item.id })}
      activeOpacity={0.9}
    >
      <Image 
        source={{ uri: item.image || 'https://images.unsplash.com/photo-1500514966906-fe245eea9344?w=400' }}
        style={styles.experienceImage}
        accessibilityLabel={item.title || 'Experience image'}
      />
      <View style={styles.experienceContent}>
        <Text style={styles.experienceTitle} numberOfLines={2}>{item.title}</Text>
        <View style={styles.experienceLocation}>
          <MapPin size={12} color={COLORS.silver} />
          <Text style={styles.experienceLocationText}>{item.location}</Text>
        </View>
        <View style={styles.experienceMeta}>
          <View style={styles.experienceDuration}>
            <Clock size={12} color={COLORS.silver} />
            <Text style={styles.experienceDurationText}>{item.duration}</Text>
          </View>
          <View style={styles.experienceRating}>
            <Star size={12} color={COLORS.accent} fill={COLORS.accent} />
            <Text style={styles.experienceRatingText}>{item.rating}</Text>
          </View>
        </View>
        <Text style={styles.experiencePrice}>From ${item.price}/person</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Adventures</Text>
        <Text style={styles.headerSubtitle}>Discover unique experiences</Text>
      </View>

      {experiences.length === 0 && !loading ? (
        <View style={styles.emptyContainer}>
          <Compass size={64} color={COLORS.silver} />
          <Text style={styles.emptyTitle}>No experiences available</Text>
          <Text style={styles.emptySubtitle}>Check back soon for new adventures!</Text>
          {error && (
            <TouchableOpacity style={styles.retryButton} onPress={loadExperiences}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={experiences}
          renderItem={renderExperienceItem}
          keyExtractor={(item) => item.id?.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
              colors={[COLORS.accent]}
            />
          }
        />
      )}
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  header: { padding: spacing[6], paddingTop: 60, backgroundColor: COLORS.dark },
  headerTitle: { color: COLORS.cream, fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold },
  headerSubtitle: { color: COLORS.silver, fontSize: typography.fontSize.sm, marginTop: 4 },
  listContent: { padding: spacing[4], paddingBottom: 100 },
  experienceCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    marginBottom: spacing[4],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  experienceImage: { width: '100%', height: 180 },
  experienceContent: { padding: spacing[4] },
  experienceTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginBottom: 8 },
  experienceLocation: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  experienceLocationText: { color: COLORS.silver, fontSize: typography.fontSize.xs, marginLeft: 4 },
  experienceMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  experienceDuration: { flexDirection: 'row', alignItems: 'center' },
  experienceDurationText: { color: COLORS.silver, fontSize: typography.fontSize.xs, marginLeft: 4 },
  experienceRating: { flexDirection: 'row', alignItems: 'center' },
  experienceRatingText: { color: COLORS.cream, fontSize: typography.fontSize.xs, marginLeft: 4 },
  experiencePrice: { color: COLORS.accent, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginTop: 20, marginBottom: 8 },
  emptySubtitle: { color: COLORS.silver, fontSize: typography.fontSize.sm, textAlign: 'center' },
  retryButton: {
    marginTop: spacing[4],
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.lg,
  },
  retryButtonText: { color: COLORS.cream, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold },
});