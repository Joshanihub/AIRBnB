/**
 * RoomDetailsScreen - Property details view
 * Refactored for stability
 */

import React, { useState, useEffect } from 'react';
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
  Users, 
  Bed, 
  Bath, 
  Wifi, 
  Car, 
  Shield,
  Calendar,
  Cloud,
} from 'lucide-react-native';
import { requireAuth } from '../utils/authRedirect';
import { roomsAPI, favoritesAPI } from '../services/api';
import { Colors } from '../constants/colors';

// Weather Widget import
let WeatherWidget = null;
try {
  WeatherWidget = require('../components/weather/WeatherWidget').default;
} catch (e) {
  console.log('WeatherWidget not available');
}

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
export default function RoomDetailsScreen({ navigation, route }) {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Booking state
  const [checkIn, setCheckIn] = useState(null);
  const [checkOut, setCheckOut] = useState(null);
  const [guests, setGuests] = useState(1);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectingCheckIn, setSelectingCheckIn] = useState(true);

  const roomId = route?.params?.id;
  const preselectedDates = route?.params;

  useEffect(() => {
    let mounted = true;

    const loadRoom = async () => {
      if (!roomId) {
        setError('Room not found');
        setLoading(false);
        return;
      }

      try {
        setError(null);
        const response = await roomsAPI.getById(roomId);
        const roomData = response.data;

        if (!mounted) return;
        setRoom(roomData || null);

        try {
          const savedResponse = await favoritesAPI.check(roomId);
          if (mounted) setSaved(Boolean(savedResponse.data?.saved));
        } catch {
          if (mounted) setSaved(false);
        }
      } catch (err) {
        if (__DEV__) {
          console.warn('Room unavailable:', err?.message || err);
        }
        if (mounted) {
          setRoom(null);
          setError('Room unavailable right now');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadRoom();

    return () => {
      mounted = false;
    };
  }, [roomId]);

  const handleToggleSaved = async () => {
    if (!room?.id) return;

    const nextSaved = !saved;
    setSaved(nextSaved);

    try {
      if (nextSaved) {
        await favoritesAPI.add(room.id);
      } else {
        await favoritesAPI.remove(room.id);
      }
    } catch (err) {
      setSaved(!nextSaved);
      if (__DEV__) {
        console.warn('Favorite update failed:', err?.message || err);
      }
      Alert.alert('Saved update failed', 'Please sign in and try again.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (!room) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.emptyTitle}>{error || 'Room unavailable'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation?.goBack()}>
          <Text style={styles.retryButtonText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageContainer}>
          <Image 
            source={createImageSource(room.images?.[currentImageIndex] || { image_url: room.images?.[0] })}
            style={styles.mainImage}
            alt={room.name}
          />
          
          {/* Navigation */}
          <View style={styles.imageNav}>
            <TouchableOpacity 
              style={styles.navButton}
              onPress={() => navigation?.goBack()}
            >
              <ArrowLeft color={COLORS.dark} size={24} />
            </TouchableOpacity>
            <View style={styles.navRight}>
              <TouchableOpacity 
                style={styles.navButton}
                onPress={handleToggleSaved}
              >
                <Heart 
                  color={saved ? COLORS.accent : COLORS.dark} 
                  fill={saved ? COLORS.accent : 'transparent'} 
                  size={24} 
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.navButton}>
                <Share2 color={COLORS.dark} size={24} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Image Dots */}
          {room.images?.length > 1 && (
            <View style={styles.imageDots}>
              {room.images.map((_, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dot,
                    currentImageIndex === index && styles.dotActive
                  ]}
                  onPress={() => setCurrentImageIndex(index)}
                />
              ))}
            </View>
          )}
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title & Rating */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{room.name}</Text>
              <View style={styles.locationRow}>
                <MapPin size={14} color={COLORS.accent} />
                <Text style={styles.location}>{room.location}</Text>
              </View>
            </View>
            <View style={styles.ratingBox}>
              <Star size={16} color={COLORS.accent} fill={COLORS.accent} />
              <Text style={styles.rating}>{room.rating}</Text>
              <Text style={styles.reviewCount}>({room.review_count})</Text>
            </View>
          </View>

          {/* Quick Stats */}
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Users size={18} color={COLORS.silver} />
              <Text style={styles.statText}>{room.max_guests} guests</Text>
            </View>
            <View style={styles.stat}>
              <Bed size={18} color={COLORS.silver} />
              <Text style={styles.statText}>{room.bedrooms} beds</Text>
            </View>
            <View style={styles.stat}>
              <Bath size={18} color={COLORS.silver} />
              <Text style={styles.statText}>{room.bathrooms} baths</Text>
            </View>
          </View>

          {/* Host Info */}
          <View style={styles.hostSection}>
            <Image 
              source={createImageSource(room.host)}
              style={styles.hostImage}
              alt={`Host: ${room.host?.name}`}
            />
            <View style={styles.hostInfo}>
              <Text style={styles.hostLabel}>Hosted by</Text>
              <Text style={styles.hostName}>{room.host?.name}</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this place</Text>
            <Text style={styles.description}>{room.description}</Text>
          </View>

          {/* Weather Widget */}
          {WeatherWidget && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Cloud size={18} color={COLORS.accent} />
                <Text style={styles.sectionTitleInline}>Weather at this location</Text>
              </View>
              <WeatherWidget 
                roomId={room.id}
                locationName={room.location}
                compact={false}
              />
            </View>
          )}

          {/* Amenities */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>What this place offers</Text>
            <View style={styles.amenitiesGrid}>
              {room.amenities?.map((amenity, index) => (
                <View key={index} style={styles.amenityItem}>
                  {amenity === 'WiFi' && <Wifi size={20} color={COLORS.cream} />}
                  {amenity === 'Parking' && <Car size={20} color={COLORS.cream} />}
                  {amenity === 'Security' && <Shield size={20} color={COLORS.cream} />}
                  {!['WiFi', 'Parking', 'Security'].includes(amenity) && (
                    <View style={styles.amenityDot} />
                  )}
                  <Text style={styles.amenityText}>{amenity}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Booking Section */}
          <View style={styles.bookingSection}>
            <Text style={styles.sectionTitle}>Select Your Dates</Text>
            
            <View style={styles.dateRow}>
              <TouchableOpacity 
                style={styles.dateInput}
                onPress={() => {
                  setSelectingCheckIn(true);
                  setShowDatePicker(true);
                }}
              >
                <Calendar size={18} color={COLORS.accent} />
                <View style={styles.dateInputContent}>
                  <Text style={styles.dateInputLabel}>Check-in</Text>
                  <Text style={styles.dateInputValue}>
                    {checkIn ? new Date(checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Select date'}
                  </Text>
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.dateInput}
                onPress={() => {
                  setSelectingCheckIn(false);
                  setShowDatePicker(true);
                }}
              >
                <Calendar size={18} color={COLORS.accent} />
                <View style={styles.dateInputContent}>
                  <Text style={styles.dateInputLabel}>Check-out</Text>
                  <Text style={styles.dateInputValue}>
                    {checkOut ? new Date(checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Select date'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Guests Selector */}
            <View style={styles.guestsRow}>
              <View style={styles.guestsLabel}>
                <Users size={18} color={COLORS.accent} />
                <Text style={styles.guestsLabelText}>Guests</Text>
              </View>
              <View style={styles.guestsControl}>
                <TouchableOpacity 
                  style={styles.guestButton}
                  onPress={() => guests > 1 && setGuests(guests - 1)}
                  disabled={guests <= 1}
                >
                  <Text style={[styles.guestButtonText, guests <= 1 && styles.guestButtonTextDisabled]}>−</Text>
                </TouchableOpacity>
                <Text style={styles.guestsCount}>{guests}</Text>
                <TouchableOpacity 
                  style={styles.guestButton}
                  onPress={() => guests < room.max_guests && setGuests(guests + 1)}
                  disabled={guests >= room.max_guests}
                >
                  <Text style={[styles.guestButtonText, guests >= room.max_guests && styles.guestButtonTextDisabled]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Price Summary */}
            {checkIn && checkOut && (
              <View style={styles.priceSummary}>
                <View style={styles.priceRow}>
                  <Text style={styles.priceRowLabel}>
                    ${room.price_per_night} × {Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))} nights
                  </Text>
                  <Text style={styles.priceRowValue}>
                    ${room.price_per_night * Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))}
                  </Text>
                </View>
                <View style={styles.priceRow}>
                  <Text style={styles.priceRowLabel}>Service fee</Text>
                  <Text style={styles.priceRowValue}>
                    ${Math.round(room.price_per_night * Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) * 0.12)}
                  </Text>
                </View>
                <View style={[styles.priceRow, styles.priceRowTotal]}>
                  <Text style={styles.priceRowTotalLabel}>Total</Text>
                  <Text style={styles.priceRowTotalValue}>
                    ${room.price_per_night * Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) + Math.round(room.price_per_night * Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) * 0.12)}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Spacer for bottom bar */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          {checkIn && checkOut ? (
            <>
              <Text style={styles.price}>
                ${room.price_per_night * Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) + Math.round(room.price_per_night * Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24)) * 0.12)}
              </Text>
              <Text style={styles.perNight}>total · {Math.ceil((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))} nights</Text>
            </>
          ) : (
            <>
              <Text style={styles.price}>${room.price_per_night}</Text>
              <Text style={styles.perNight}>per night</Text>
            </>
          )}
        </View>
        <TouchableOpacity 
          style={[styles.bookButton, !checkIn && !checkOut && styles.bookButtonDisabled]}
          onPress={async () => {
            if (checkIn && checkOut) {
              // Check authentication before proceeding
              const canProceed = await requireAuth(navigation, 'Checkout', { 
                roomId: room.id,
                roomName: room.name,
                roomImage: room.images?.[0],
                checkIn,
                checkOut,
                guests,
                nights
              });
              
              if (canProceed) {
                navigation?.navigate('Checkout', { 
                  roomId: room.id,
                  roomName: room.name,
                  roomImage: room.images?.[0],
                  checkIn,
                  checkOut,
                  guests,
                  nights
                });
              }
            } else {
              Alert.alert('Select Dates', 'Please select your check-in and check-out dates.');
            }
          }}
          activeOpacity={0.9}
        >
          <Text style={styles.bookButtonText}>
            {checkIn && checkOut ? 'Continue' : 'Select Dates'}
          </Text>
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
  mainImage: { width: width, height: height * 0.4 },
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
  navRight: { flexDirection: 'row', gap: 8 },
  imageDots: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { backgroundColor: COLORS.cream, width: 18 },
  content: { padding: spacing[6] },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[4] },
  title: { color: COLORS.cream, fontSize: typography.fontSize['2xl'], fontWeight: typography.fontWeight.bold, flex: 1 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  location: { color: COLORS.silver, fontSize: typography.fontSize.sm, marginLeft: 4 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rating: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold },
  reviewCount: { color: COLORS.silver, fontSize: typography.fontSize.sm },
  statsRow: { flexDirection: 'row', gap: spacing[6], paddingVertical: spacing[4], borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  stat: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statText: { color: COLORS.silver, fontSize: typography.fontSize.sm },
  hostSection: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[5], borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  hostImage: { width: 48, height: 48, borderRadius: 24 },
  hostInfo: { marginLeft: spacing[4] },
  hostLabel: { color: COLORS.silver, fontSize: typography.fontSize.xs },
  hostName: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold },
  section: { paddingVertical: spacing[5], borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing[3], gap: 8 },
  sectionTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginBottom: spacing[3] },
  sectionTitleInline: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold },
  description: { color: COLORS.silver, fontSize: typography.fontSize.base, lineHeight: 24 },
  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[4] },
  amenityItem: { flexDirection: 'row', alignItems: 'center', gap: 12, width: '45%' },
  amenityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.accent },
  amenityText: { color: COLORS.cream, fontSize: typography.fontSize.sm },
  bookingSection: {
    paddingVertical: spacing[5],
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing[3],
    marginBottom: spacing[4],
  },
  dateInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    padding: spacing[3],
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  dateInputContent: {
    marginLeft: spacing[2],
  },
  dateInputLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.xs,
  },
  dateInputValue: {
    color: COLORS.cream,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  guestsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    padding: spacing[3],
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: spacing[4],
  },
  guestsLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  guestsLabelText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
  },
  guestsControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  guestButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestButtonText: {
    color: COLORS.cream,
    fontSize: 18,
    fontWeight: typography.fontWeight.bold,
  },
  guestButtonTextDisabled: {
    color: COLORS.silver,
    opacity: 0.3,
  },
  guestsCount: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    minWidth: 24,
    textAlign: 'center',
  },
  priceSummary: {
    backgroundColor: 'rgba(235, 94, 40, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: 'rgba(235, 94, 40, 0.2)',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing[2],
  },
  priceRowLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
  priceRowValue: {
    color: COLORS.cream,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  priceRowTotal: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: spacing[3],
    marginTop: spacing[2],
    marginBottom: 0,
  },
  priceRowTotalLabel: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
  },
  priceRowTotalValue: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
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
  perNight: { color: COLORS.silver, fontSize: typography.fontSize.xs },
  bookButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
  },
  bookButtonDisabled: {
    backgroundColor: COLORS.glass,
    opacity: 0.6,
  },
  bookButtonText: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold },
});
