/**
 * ExperienceDetailsScreen - Experience/activity details view
 * Refactored for stability
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { createImageSource, getHostImageUrl } from '../utils/imageUtils';
import { 
  ArrowLeft, 
  Heart, 
  Share2, 
  Star, 
  MapPin, 
  Clock, 
  Users, 
  Calendar,
} from 'lucide-react-native';
import { experienceService } from '../services/experienceService';
import { requireAuth } from '../utils/authRedirect';import { Colors } from '../constants/colors';


const { width, height } = Dimensions.get('window');

// =============================================================================
// THEME CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  success: Colors.success,
};

const spacing = { 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 };
const borderRadius = { lg: 16, xl: 24 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30 },
  fontWeight: { medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function ExperienceDetailsScreen({ navigation, route }) {
  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  const experienceId = route?.params?.id;

  const loadExperience = useCallback(async () => {
    if (!experienceId) {
      setError('Invalid experience ID');
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const response = await experienceService.getById(experienceId);
      const experienceData = response.data;
      
      if (!experienceData) {
        setError('Experience not found');
        setExperience(null);
      } else {
        setExperience(experienceData);
      }
    } catch (err) {
      if (__DEV__) {
        console.warn('Experience unavailable:', err?.message || err);
      }
      setError('Experience unavailable right now');
      setExperience(null);
    } finally {
      setLoading(false);
    }
  }, [experienceId]);

  useEffect(() => {
    loadExperience();
  }, [experienceId, loadExperience]);

  const handleBookExperience = async () => {
    if (!experience) return;
    
    // Check authentication before proceeding
    const canProceed = await requireAuth(navigation, 'ExperienceBooking', { id: experience.id });
    
    if (canProceed) {
      Alert.alert(
        'Book Experience',
        `Would you like to book "${experience.title || experience.name}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Book Now', 
            onPress: () => {
              // Navigate to booking flow
              navigation?.navigate('ExperienceBooking', { id: experience.id });
            }
          }
        ]
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (!experience) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.emptyTitle}>{error || 'Experience unavailable'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation?.goBack()}>
          <Text style={styles.retryButtonText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image 
            source={createImageSource(experience)}
            style={styles.mainImage}
            accessibilityLabel={experience.title || experience.name || 'Experience image'}
            alt={experience.title || experience.name || 'Experience image'}
          />
          
          <View style={styles.imageNav}>
            <TouchableOpacity 
              style={styles.navButton}
              onPress={() => navigation?.goBack()}
            >
              <ArrowLeft color={COLORS.dark} size={24} />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.navButton}
              onPress={() => setSaved(!saved)}
            >
              <Heart 
                color={saved ? COLORS.accent : COLORS.dark} 
                fill={saved ? COLORS.accent : 'transparent'} 
                size={24} 
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title & Rating */}
          <Text style={styles.title}>{experience.title || experience.name}</Text>
          <View style={styles.ratingRow}>
            <Star size={16} color={COLORS.accent} fill={COLORS.accent} />
            <Text style={styles.rating}>{experience.rating}</Text>
            <Text style={styles.reviewCount}>({experience.review_count} reviews)</Text>
            <Text style={styles.dot}>·</Text>
            <MapPin size={14} color={COLORS.silver} />
            <Text style={styles.location}>{experience.location}</Text>
          </View>

          {/* Quick Info */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Clock size={20} color={COLORS.accent} />
              <Text style={styles.statText}>{experience.duration}</Text>
            </View>
            <View style={styles.stat}>
              <Users size={20} color={COLORS.accent} />
              <Text style={styles.statText}>Up to {experience.max_guests} guests</Text>
            </View>
          </View>

          {/* Host */}
          <View style={styles.hostSection}>
            <Image 
              source={createImageSource(experience.host)}
              style={styles.hostImage}
              accessibilityLabel={experience.host?.name || 'Host profile'}
              alt={experience.host?.name || 'Host profile'}
            />
            <View style={styles.hostInfo}>
              <Text style={styles.hostLabel}>Hosted by</Text>
              <Text style={styles.hostName}>{experience.host?.name || 'Host'}</Text>
              <Text style={styles.hostExp}>{experience.host?.experience_years || 'Experienced'} host</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this experience</Text>
            <Text style={styles.description}>{experience.description}</Text>
          </View>

          {/* What's Included */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What&apos;s included</Text>
            {experience.includes.map((item, index) => (
              <View key={index} style={styles.includeItem}>
                <View style={styles.includeDot} />
                <Text style={styles.includeText}>{item}</Text>
              </View>
            ))}
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.price}>${experience.price}</Text>
          <Text style={styles.perPerson}>per person</Text>
        </View>
        <TouchableOpacity 
          style={styles.bookButton}
          activeOpacity={0.9}
          onPress={handleBookExperience}
        >
          <Text style={styles.bookButtonText}>Book Experience</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  emptyTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, textAlign: 'center', marginBottom: spacing[4] },
  retryButton: { backgroundColor: COLORS.accent, paddingHorizontal: spacing[5], paddingVertical: spacing[3], borderRadius: borderRadius.lg },
  retryButtonText: { color: COLORS.cream, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold },
  imageContainer: { position: 'relative' },
  mainImage: { width: width, height: height * 0.35 },
  imageNav: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: { padding: spacing[6] },
  title: { color: COLORS.cream, fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, marginBottom: spacing[2] },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: spacing[4] },
  rating: { color: COLORS.cream, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.semibold },
  reviewCount: { color: COLORS.silver, fontSize: typography.fontSize.sm },
  dot: { color: COLORS.silver },
  location: { color: COLORS.silver, fontSize: typography.fontSize.sm, marginLeft: 2 },
  statsRow: { flexDirection: 'row', gap: spacing[6], paddingVertical: spacing[4], borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statText: { color: COLORS.silver, fontSize: typography.fontSize.sm },
  hostSection: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[5], borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  hostImage: { width: 56, height: 56, borderRadius: 28 },
  hostInfo: { marginLeft: spacing[4], flex: 1 },
  hostLabel: { color: COLORS.silver, fontSize: typography.fontSize.xs },
  hostName: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold },
  hostExp: { color: COLORS.silver, fontSize: typography.fontSize.xs, marginTop: 2 },
  section: { paddingVertical: spacing[5], borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  sectionTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginBottom: spacing[3] },
  description: { color: COLORS.silver, fontSize: typography.fontSize.base, lineHeight: 24 },
  includeItem: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing[2] },
  includeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.accent, marginRight: spacing[3] },
  includeText: { color: COLORS.cream, fontSize: typography.fontSize.base },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  price: { color: COLORS.cream, fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold },
  perPerson: { color: COLORS.silver, fontSize: typography.fontSize.xs },
  bookButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
  },
  bookButtonText: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold },
});
