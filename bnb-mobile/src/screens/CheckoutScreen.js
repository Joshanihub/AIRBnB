/**
 * CheckoutScreen - Booking checkout and payment
 * Refactored for stability
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { 
  ArrowLeft, 
  CreditCard, 
  Shield, 
  CheckCircle, 
  Calendar, 
  Users, 
  MapPin,
  Phone,
  Smartphone,
  Clock,
  AlertCircle,
} from 'lucide-react-native';
import { requireAuth } from '../utils/authRedirect';
import { bookingsAPI, paymentsAPI } from '../services/api';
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
  success: Colors.success,
  error: Colors.error,
};

const spacing = { 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 };
const borderRadius = { lg: 16, xl: 24 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24 },
  fontWeight: { medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function CheckoutScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [errors, setErrors] = useState({});
  const [processingPayment, setProcessingPayment] = useState(false);

  // Check authentication on component mount
  useEffect(() => {
    const checkAuth = async () => {
      const canProceed = await requireAuth(navigation, 'Checkout', route?.params || {});
      if (!canProceed) {
        // User was redirected to login, component will unmount
        return;
      }
      setLoading(false);
    };
    
    checkAuth();
  }, [navigation, route?.params]);
  
  // Get booking details from route params or use defaults
  const {
    roomId = null,
    roomName = 'Selected stay',
    roomImage = null,
    roomLocation = 'Location unavailable',
    pricePerNight = 0,
    checkIn = null,
    checkOut = null,
    guests = 1,
    nights = 0
  } = route?.params || {};

  // Calculate pricing
  const roomPrice = pricePerNight * nights;
  const serviceFee = Math.round(roomPrice * 0.12);
  const totalPrice = roomPrice + serviceFee;

  // Format dates for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Select date';
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const validatePayment = () => {
    const newErrors = {};
    
    if (paymentMethod === 'card') {
      if (!cardNumber.trim()) newErrors.cardNumber = 'Card number is required';
      else if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) newErrors.cardNumber = 'Invalid card number';
      
      if (!expiry.trim()) newErrors.expiry = 'Expiry date is required';
      else if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) newErrors.expiry = 'Invalid format (MM/YY)';
      
      if (!cvv.trim()) newErrors.cvv = 'CVV is required';
      else if (!/^\d{3,4}$/.test(cvv)) newErrors.cvv = 'Invalid CVV';
      
      if (!cardName.trim()) newErrors.cardName = 'Cardholder name is required';
    }
    
    if (paymentMethod === 'mpesa') {
      if (!phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
      else if (!/^\d{9,12}$/.test(phoneNumber.replace(/\D/g, ''))) newErrors.phoneNumber = 'Invalid phone number';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleConfirm = async () => {
    if (!roomId || !checkIn || !checkOut || nights <= 0) {
      Alert.alert('Missing booking details', 'Please choose a stay and valid dates before checking out.');
      return;
    }

    if (!validatePayment()) {
      Alert.alert('Validation Error', 'Please correct the errors and try again.');
      return;
    }

    if (paymentMethod === 'card') {
      Alert.alert('Card payments unavailable', 'Card payments need a backend payment provider before they can be used.');
      return;
    }

    setLoading(true);
    setProcessingPayment(true);
    
    try {
      const bookingResponse = await bookingsAPI.create({
        room_id: roomId,
        check_in: checkIn,
        check_out: checkOut,
        guests,
        total_amount: totalPrice,
        payment_method: paymentMethod,
        status: 'pending',
      });

      const booking = bookingResponse.data;

      if (paymentMethod === 'mpesa') {
        await paymentsAPI.initiateMpesa(phoneNumber, totalPrice, booking.id);
      }
      
      navigation?.replace('PaymentStatus', {
        status: paymentMethod === 'mpesa' ? 'pending' : 'success',
        bookingId: booking.id,
        roomName,
        totalPrice,
        paymentMethod,
        checkIn,
        checkOut
      });
      
    } catch (error) {
      console.error('Payment error:', error);
      navigation?.replace('PaymentStatus', {
        status: 'failed',
        error: error.message || 'Payment failed. Please try again.',
        roomName,
        totalPrice
      });
    } finally {
      setLoading(false);
      setProcessingPayment(false);
    }
  };

  const formatCardNumber = (text) => {
    const cleaned = text.replace(/\D/g, '');
    const chunks = cleaned.match(/.{1,4}/g) || [];
    return chunks.join(' ').substr(0, 19);
  };

  const formatExpiry = (text) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation?.goBack()}
        >
          <ArrowLeft color={COLORS.cream} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confirm & Pay</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Room Summary */}
        <TouchableOpacity 
          style={styles.roomCard}
          onPress={() => navigation?.navigate('RoomDetails', { id: roomId })}
        >
          <Image 
            source={roomImage ? { uri: roomImage } : require('../../assets/icon.png')}
            style={styles.roomImage}
            alt={roomName}
          />
          <View style={styles.roomInfo}>
            <Text style={styles.roomName}>{roomName}</Text>
            <View style={styles.roomLocation}>
              <MapPin size={12} color={COLORS.silver} />
              <Text style={styles.roomLocationText}>{roomLocation}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Trip Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your trip</Text>
          <View style={styles.tripRow}>
            <View style={styles.tripIcon}>
              <Calendar size={20} color={COLORS.accent} />
            </View>
            <View style={styles.tripDetails}>
              <Text style={styles.tripLabel}>Dates</Text>
              <Text style={styles.tripValue}>
                {formatDate(checkIn)} - {formatDate(checkOut)}
              </Text>
            </View>
          </View>
          <View style={styles.tripRow}>
            <View style={styles.tripIcon}>
              <Users size={20} color={COLORS.accent} />
            </View>
            <View style={styles.tripDetails}>
              <Text style={styles.tripLabel}>Guests</Text>
              <Text style={styles.tripValue}>{guests} {guests === 1 ? 'guest' : 'guests'}</Text>
            </View>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment method</Text>
          
          <TouchableOpacity 
            style={[styles.paymentOption, paymentMethod === 'card' && styles.paymentOptionActive]}
            onPress={() => setPaymentMethod('card')}
          >
            <CreditCard size={20} color={paymentMethod === 'card' ? COLORS.accent : COLORS.silver} />
            <Text style={[styles.paymentText, paymentMethod === 'card' && styles.paymentTextActive]}>
              Credit/Debit Card
            </Text>
            {paymentMethod === 'card' && <CheckCircle size={18} color={COLORS.accent} />}
          </TouchableOpacity>

          {paymentMethod === 'card' && (
            <View style={styles.cardForm}>
              <View style={styles.inputGroup}>
                <TextInput
                  style={[styles.input, errors.cardNumber && styles.inputError]}
                  placeholder="Card number"
                  placeholderTextColor={COLORS.silver}
                  value={formatCardNumber(cardNumber)}
                  onChangeText={(text) => {
                    setCardNumber(text);
                    if (errors.cardNumber) setErrors(prev => ({ ...prev, cardNumber: null }));
                  }}
                  keyboardType="number-pad"
                  maxLength={19}
                />
                {errors.cardNumber && (
                  <Text style={styles.errorText}>{errors.cardNumber}</Text>
                )}
              </View>
              
              <View style={styles.row}>
                <View style={[styles.inputGroup, styles.halfInput]}>
                  <TextInput
                    style={[styles.input, errors.expiry && styles.inputError]}
                    placeholder="MM/YY"
                    placeholderTextColor={COLORS.silver}
                    value={formatExpiry(expiry)}
                    onChangeText={(text) => {
                      setExpiry(text);
                      if (errors.expiry) setErrors(prev => ({ ...prev, expiry: null }));
                    }}
                    keyboardType="number-pad"
                    maxLength={5}
                  />
                  {errors.expiry && (
                    <Text style={styles.errorText}>{errors.expiry}</Text>
                  )}
                </View>
                
                <View style={[styles.inputGroup, styles.halfInput]}>
                  <TextInput
                    style={[styles.input, errors.cvv && styles.inputError]}
                    placeholder="CVV"
                    placeholderTextColor={COLORS.silver}
                    value={cvv}
                    onChangeText={(text) => {
                      setCvv(text);
                      if (errors.cvv) setErrors(prev => ({ ...prev, cvv: null }));
                    }}
                    keyboardType="number-pad"
                    maxLength={4}
                    secureTextEntry
                  />
                  {errors.cvv && (
                    <Text style={styles.errorText}>{errors.cvv}</Text>
                  )}
                </View>
              </View>
              
              <View style={styles.inputGroup}>
                <TextInput
                  style={[styles.input, errors.cardName && styles.inputError]}
                  placeholder="Cardholder name"
                  placeholderTextColor={COLORS.silver}
                  value={cardName}
                  onChangeText={(text) => {
                    setCardName(text);
                    if (errors.cardName) setErrors(prev => ({ ...prev, cardName: null }));
                  }}
                />
                {errors.cardName && (
                  <Text style={styles.errorText}>{errors.cardName}</Text>
                )}
              </View>
            </View>
          )}

          <TouchableOpacity 
            style={[styles.paymentOption, paymentMethod === 'mpesa' && styles.paymentOptionActive]}
            onPress={() => setPaymentMethod('mpesa')}
          >
            <Text style={styles.mpesaIcon}>M</Text>
            <Text style={[styles.paymentText, paymentMethod === 'mpesa' && styles.paymentTextActive]}>
              M-Pesa
            </Text>
            {paymentMethod === 'mpesa' && <CheckCircle size={18} color={COLORS.accent} />}
          </TouchableOpacity>
          
          {paymentMethod === 'mpesa' && (
            <View style={styles.mpesaForm}>
              <View style={styles.inputGroup}>
                <TextInput
                  style={[styles.input, errors.phoneNumber && styles.inputError]}
                  placeholder="Phone number (2547XXXXXXXX)"
                  placeholderTextColor={COLORS.silver}
                  value={phoneNumber}
                  onChangeText={(text) => {
                    setPhoneNumber(text);
                    if (errors.phoneNumber) setErrors(prev => ({ ...prev, phoneNumber: null }));
                  }}
                  keyboardType="phone-pad"
                  maxLength={12}
                />
                {errors.phoneNumber && (
                  <Text style={styles.errorText}>{errors.phoneNumber}</Text>
                )}
              </View>
              <View style={styles.mpesaNote}>
                <Smartphone size={16} color={COLORS.silver} />
                <Text style={styles.mpesaNoteText}>
                  You&apos;ll receive an STK push to confirm payment
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Price Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>${pricePerNight} × {nights} nights</Text>
            <Text style={styles.priceValue}>${roomPrice}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Service fee</Text>
            <Text style={styles.priceValue}>${serviceFee}</Text>
          </View>
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${totalPrice}</Text>
          </View>
        </View>

        {/* Security Note */}
        <View style={styles.securityNote}>
          <Shield size={16} color={COLORS.success} />
          <Text style={styles.securityText}>
            Your payment is protected by industry-standard encryption
          </Text>
        </View>

        {/* Processing Indicator */}
        {processingPayment && (
          <View style={styles.processingOverlay}>
            <View style={styles.processingCard}>
              <ActivityIndicator size="large" color={COLORS.accent} />
              <Text style={styles.processingText}>Processing payment...</Text>
              <Text style={styles.processingSubtext}>Please don&apos;t close this app</Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Confirm Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
          onPress={handleConfirm}
          disabled={loading || processingPayment}
          activeOpacity={0.9}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.cream} />
          ) : (
            <>
              <Text style={styles.confirmButtonText}>Confirm Booking</Text>
              <Text style={styles.confirmButtonPrice}>${totalPrice}</Text>
            </>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
  },
  backButton: { padding: spacing[2] },
  headerTitle: { color: COLORS.cream, fontSize: typography.fontSize.xl, fontWeight: typography.fontWeight.bold },
  content: { flex: 1, paddingHorizontal: spacing[4] },
  roomCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing[3],
    marginBottom: spacing[6],
  },
  roomImage: { width: 80, height: 80, borderRadius: borderRadius.lg },
  roomInfo: { flex: 1, marginLeft: spacing[3], justifyContent: 'center' },
  roomName: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold },
  roomLocation: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  roomLocationText: { color: COLORS.silver, fontSize: typography.fontSize.xs, marginLeft: 4 },
  section: { marginBottom: spacing[6] },
  sectionTitle: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginBottom: spacing[4] },
  tripRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing[3] },
  tripIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(235, 94, 40, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripDetails: { marginLeft: spacing[3], flex: 1 },
  tripLabel: { color: COLORS.silver, fontSize: typography.fontSize.xs },
  tripValue: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.medium },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    marginBottom: spacing[3],
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  paymentOptionActive: { borderColor: COLORS.accent },
  paymentText: { flex: 1, marginLeft: spacing[3], color: COLORS.silver, fontSize: typography.fontSize.base },
  paymentTextActive: { color: COLORS.cream, fontWeight: typography.fontWeight.medium },
  mpesaIcon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#00A651',
    color: COLORS.cream,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: typography.fontWeight.bold,
  },
  cardForm: { marginBottom: spacing[3] },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: spacing[3],
  },
  row: { flexDirection: 'row', gap: spacing[3] },
  halfInput: { flex: 1 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[2] },
  priceLabel: { color: COLORS.silver, fontSize: typography.fontSize.base },
  priceValue: { color: COLORS.cream, fontSize: typography.fontSize.base },
  totalRow: { borderTopWidth: 1, borderTopColor: 'rgba(255, 255, 255, 0.1)', paddingTop: spacing[3], marginTop: spacing[2] },
  totalLabel: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.bold },
  totalValue: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing[3],
    gap: spacing[2],
  },
  securityText: { color: COLORS.silver, fontSize: typography.fontSize.xs, flex: 1 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.glass,
    padding: spacing[4],
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing[4],
  },
  confirmButtonDisabled: { opacity: 0.6 },
  confirmButtonText: { color: COLORS.cream, fontSize: typography.fontSize.base, fontWeight: typography.fontWeight.semibold },
  confirmButtonPrice: { color: COLORS.cream, fontSize: typography.fontSize.lg, fontWeight: typography.fontWeight.bold, marginLeft: spacing[3] },
  
  // Enhanced form styles
  inputGroup: { marginBottom: spacing[3] },
  inputError: { borderColor: COLORS.error },
  errorText: { color: COLORS.error, fontSize: typography.fontSize.xs, marginTop: 4 },
  mpesaForm: { marginTop: spacing[3] },
  mpesaNote: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(235, 94, 40, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing[3],
    gap: spacing[2],
    marginTop: spacing[3],
  },
  mpesaNoteText: { 
    color: COLORS.silver, 
    fontSize: typography.fontSize.xs, 
    flex: 1 
  },
  
  // Processing overlay
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  processingCard: {
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius.xl,
    padding: spacing[6],
    alignItems: 'center',
    gap: spacing[3],
  },
  processingText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
  },
  processingSubtext: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    textAlign: 'center',
  },
});
