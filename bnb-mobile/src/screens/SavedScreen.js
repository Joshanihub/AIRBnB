/**
 * SavedScreen - User's saved/favorited properties
 * Refactored for stability
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import { Heart, MapPin, Star } from 'lucide-react-native';
import { favoritesAPI } from '../services/api';
import { Colors } from '../constants/colors';

// =============================================================================
// THEME CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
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
// MAIN COMPONENT
// =============================================================================
export default function SavedScreen({ navigation }) {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadSaved = useCallback(async () => {
    try {
      setError(null);
      const response = await favoritesAPI.getAll();
      const savedRooms = (response.data || [])
        .map((item) => item.Room || item.room || item)
        .filter(Boolean);
      setSaved(savedRooms);
    } catch (err) {
      if (__DEV__) {
        console.warn('Saved properties unavailable:', err?.message || err);
      }
      setError('Saved properties are unavailable right now');
      setSaved([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSaved();
  };

  const renderSavedItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.savedCard}
      onPress={() => navigation?.navigate('RoomDetails', { id: item.id })}
      activeOpacity={0.9}
    >
      <Image 
        source={item.image || item.image_url ? { uri: item.image || item.image_url } : require('../../assets/icon.png')}
        style={styles.savedImage}
        alt={item.name || 'Saved property'}
      />
      <View style={styles.savedContent}>
        <Text style={styles.savedTitle} numberOfLines={1}>{item.name}</Text>
        <View style={styles.savedLocation}>
          <MapPin size={12} color={COLORS.silver} />
          <Text style={styles.savedLocationText}>{item.location}</Text>
        </View>
        <View style={styles.savedFooter}>
          <View style={styles.savedRating}>
            <Star size={12} color={COLORS.accent} fill={COLORS.accent} />
            <Text style={styles.savedRatingText}>{item.rating != null && !isNaN(Number(item.rating)) ? Number(item.rating).toFixed(1) : '0.0'}</Text>
          </View>
          <Text style={styles.savedPrice}>${item.price_per_night}/night</Text>
        </View>
      </View>
      <TouchableOpacity style={styles.heartButton}>
        <Heart size={20} color={COLORS.accent} fill={COLORS.accent} />
      </TouchableOpacity>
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
        <Text style={styles.headerTitle}>Saved</Text>
        <Text style={styles.headerSubtitle}>{saved.length} properties</Text>
      </View>

      {saved.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Heart size={64} color={COLORS.silver} />
          <Text style={styles.emptyTitle}>No saved properties</Text>
          <Text style={styles.emptySubtitle}>{error || 'Save properties you love to view them later'}</Text>
        </View>
      ) : (
        <FlatList
          data={saved}
          renderItem={renderSavedItem}
          keyExtractor={(item, index) => item.id?.toString() || `saved-${index}`}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.accent}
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
  savedCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    marginBottom: spacing[4],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  savedImage: { width: 120, height: 120 },
  savedContent: { flex: 1, padding: spacing[3], justifyContent: 'center' },
  savedTitle: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold, marginBottom: 4 },
  savedLocation: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  savedLocationText: { color: COLORS.silver, fontSize: typography.fontSize.xs, marginLeft: 4 },
  savedFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  savedRating: { flexDirection: 'row', alignItems: 'center' },
  savedRatingText: { color: COLORS.cream, fontSize: typography.fontSize.xs, marginLeft: 4 },
  savedPrice: { color: COLORS.accent, fontSize: typography.fontSize.sm, fontWeight: typography.fontWeight.bold },
  heartButton: { position: 'absolute', top: 10, right: 10, padding: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginTop: 20, marginBottom: 8 },
  emptySubtitle: { color: COLORS.silver, fontSize: typography.fontSize.sm, textAlign: 'center' },
});
