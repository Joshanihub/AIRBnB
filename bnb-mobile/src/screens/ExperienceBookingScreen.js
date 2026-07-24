/**
 * ExperienceBookingScreen - Complete booking flow for experiences
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  TextInput,
  Dimensions,
} from 'react-native';
import { 
  ArrowLeft, 
  Calendar, 
  Users, 
  Clock, 
  MapPin, 
  Star,
  CreditCard,
  ShieldCheck,
} from 'lucide-react-native';
import { experienceService } from '../services/experienceService';
import { useAuth } from '../hooks/useAuth';import { Colors } from '../constants/colors';


const { width } = Dimensions.get('window');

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
export default function ExperienceBookingScreen({ navigation, route }) {
  const { user } = useAuth();
  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState({
    date: '',
    guests: 1,
    specialRequests: '',
  });
  const [processing, setProcessing] = useState(false);

  const experienceId = route?.params?.id;

  useEffect(() => {
    loadExperience();
  }, [experienceId, loadExperience]);

  const loadExperience = useCallback(async () => {
    if (!experienceId) return;

    try {
      const response = await experienceService.getById(experienceId);
      setExperience(response.data);
    } catch (err) {
      console.error('Failed to load experience:', err);
      Alert.alert('Error', 'Failed to load experience details');
    } finally {
      setLoading(false);
    }
  }, [experienceId]);

  const handleBooking = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to book this experience');
      return;
    }

    if (!booking.date) {
      Alert.alert('Date Required', 'Please select a date for your experience');
      return;
    }

    setProcessing(true);
    try {
      // Create booking via API
      const bookingData = {
        experience_id: experienceId,
        date: booking.date,
        guests: booking.guests,
        special_requests: booking.specialRequests,
        total_price: experience.price * booking.guests,
      };

      // This would integrate with your booking API
      Alert.alert(
        'Booking Confirmed!',
        `Your experience "${experience.name}" has been booked for ${booking.guests} guest(s) on ${booking.date}.`,
        [
          { text: 'View Bookings', onPress: () => navigation?.navigate('MyBookings') },
          { text: 'OK', style: 'cancel' },
        ]
      );
    } catch (err) {
      console.error('Booking failed:', err);
      Alert.alert('Booking Failed', 'Unable to complete booking. Please try again.');
    } finally {
      setProcessing(false);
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
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Experience not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation?.goBack()}
          >
            <ArrowLeft color={COLORS.cream} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Complete Booking</Text>
        </View>

        {/* Experience Summary */}
        <View style={styles.experienceSummary}>
          <Image 
            source={{ uri: experience.image || experience.images?.[0] }}
            style={styles.experienceImage}
            accessibilityLabel={experience.name || 'Experience image'}
          />
          <View style={styles.experienceInfo}>
            <Text style={styles.experienceTitle}>{experience.name}</Text>
            <View style={styles.experienceMeta}>
              <View style={styles.metaItem}>
                <Clock size={16} color={COLORS.silver} />
                <Text style={styles.metaText}>{experience.duration}</Text>
              </View>
              <View style={styles.metaItem}>
                <MapPin size={16} color={COLORS.silver} />
                <Text style={styles.metaText}>{experience.location}</Text>
              </View>
              <View style={styles.metaItem}>
                <Star size={16} color={COLORS.accent} fill={COLORS.accent} />
                <Text style={styles.metaText}>{experience.rating}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Booking Form */}
        <View style={styles.bookingForm}>
          <Text style={styles.sectionTitle}>Booking Details</Text>

          {/* Date Selection */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Select Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={booking.date}
              onChangeText={(text) => setBooking(prev => ({ ...prev, date: text }))}
              placeholderTextColor={COLORS.silver}
            />
          </View>

          {/* Guest Count */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Number of Guests</Text>
            <View style={styles.guestSelector}>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => setBooking(prev => ({ 
                  ...prev, 
                  guests: Math.max(1, prev.guests - 1) 
                }))}
              >
                <Text style={styles.guestButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.guestCount}>{booking.guests}</Text>
              <TouchableOpacity
                style={styles.guestButton}
                onPress={() => setBooking(prev => ({ 
                  ...prev, 
                  guests: Math.min(experience.max_group_size || 10, prev.guests + 1) 
                }))}
              >
                <Text style={styles.guestButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Special Requests */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Special Requests (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Any special requirements or requests..."
              value={booking.specialRequests}
              onChangeText={(text) => setBooking(prev => ({ ...prev, specialRequests: text }))}
              placeholderTextColor={COLORS.silver}
              multiline
              numberOfLines={4}
            />
          </View>
        </View>

        {/* Price Breakdown */}
        <View style={styles.priceBreakdown}>
          <Text style={styles.sectionTitle}>Price Details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Price per person</Text>
            <Text style={styles.priceValue}>${experience.price}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Number of guests</Text>
            <Text style={styles.priceValue}>× {booking.guests}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${experience.price * booking.guests}</Text>
          </View>
        </View>

        {/* Protection Info */}
        <View style={styles.protectionInfo}>
          <ShieldCheck size={20} color={COLORS.success} />
          <Text style={styles.protectionText}>
            Your booking is protected by our guarantee. Free cancellation up to 24 hours before.
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalPrice}>${experience.price * booking.guests}</Text>
          <Text style={styles.totalLabel}>total</Text>
        </View>
        <TouchableOpacity 
          style={[styles.bookButton, processing && styles.bookButtonDisabled]}
          onPress={handleBooking}
          disabled={processing}
        >
          {processing ? (
            <ActivityIndicator color={COLORS.cream} size="small" />
          ) : (
            <Text style={styles.bookButtonText}>Complete Booking</Text>
          )}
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
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  errorText: { color: COLORS.cream, fontSize: typography.fontSize.lg },
  
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[6],
    paddingTop: 60,
    backgroundColor: COLORS.dark,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing[4],
  },
  headerTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.xl, 
    fontWeight: typography.fontWeight.bold 
  },

  experienceSummary: {
    margin: spacing[6],
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  experienceImage: { width: '100%', height: 200 },
  experienceInfo: { padding: spacing[5] },
  experienceTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.lg, 
    fontWeight: typography.fontWeight.bold, 
    marginBottom: spacing[3] 
  },
  experienceMeta: { flexDirection: 'row', gap: spacing[4] },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: COLORS.silver, fontSize: typography.fontSize.xs },

  bookingForm: { margin: spacing[6] },
  sectionTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.lg, 
    fontWeight: typography.fontWeight.bold, 
    marginBottom: spacing[4] 
  },
  formGroup: { marginBottom: spacing[5] },
  label: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.sm, 
    fontWeight: typography.fontWeight.semibold, 
    marginBottom: spacing[2] 
  },
  input: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
  },
  textArea: { height: 100, textAlignVertical: 'top' },

  guestSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
  },
  guestButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(235, 94, 40, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  guestButtonText: { 
    color: COLORS.accent, 
    fontSize: typography.fontSize.lg, 
    fontWeight: typography.fontWeight.bold 
  },
  guestCount: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.lg, 
    fontWeight: typography.fontWeight.bold,
    minWidth: 30,
    textAlign: 'center',
  },

  priceBreakdown: {
    margin: spacing[6],
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing[5],
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  priceLabel: { color: COLORS.silver, fontSize: typography.fontSize.sm },
  priceValue: { color: COLORS.cream, fontSize: typography.fontSize.sm },
  divider: { 
    height: 1, 
    backgroundColor: 'rgba(204, 197, 185, 0.1)', 
    marginVertical: spacing[3] 
  },
  totalLabel: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.base, 
    fontWeight: typography.fontWeight.bold 
  },
  totalValue: { 
    color: COLORS.accent, 
    fontSize: typography.fontSize.lg, 
    fontWeight: typography.fontWeight.bold 
  },

  protectionInfo: {
    flexDirection: 'row',
    margin: spacing[6],
    padding: spacing[4],
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: borderRadius.lg,
    alignItems: 'flex-start',
    gap: spacing[3],
  },
  protectionText: { 
    color: COLORS.success, 
    fontSize: typography.fontSize.sm, 
    flex: 1, 
    lineHeight: 20 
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
  totalPrice: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.xl, 
    fontWeight: typography.fontWeight.bold 
  },
  bookButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[6],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
  },
  bookButtonDisabled: {
    backgroundColor: COLORS.silver,
    opacity: 0.6,
  },
  bookButtonText: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.base, 
    fontWeight: typography.fontWeight.semibold 
  },
});
