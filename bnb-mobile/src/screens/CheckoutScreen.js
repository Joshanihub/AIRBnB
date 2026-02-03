import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  Switch
} from 'react-native';
import { 
  ArrowLeft, Calendar, Users, CreditCard, 
  Smartphone, ShieldCheck, CheckCircle2, 
  AlertTriangle, ChevronRight, Info
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { roomsAPI } from '../services/api';
import { bookingService } from '../services/bookingService';
import { paymentService } from '../services/paymentService';
import { subscriptionService } from '../services/subscriptionService';

export default function CheckoutScreen({ route, navigation }) {
  const { id } = route.params;
  const { token, user } = useAuth();
  const { t } = useTranslation();
  
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  const [bookingData, setBookingData] = useState({
    check_in: '',
    check_out: '',
    guests: 1,
    special_requests: ''
  });
  
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [pricing, setPricing] = useState(null);
  const [userSubscription, setUserSubscription] = useState(null);

  useEffect(() => {
    loadRoomAndSubscription();
  }, [id, token]);

  const loadRoomAndSubscription = async () => {
    try {
      const [roomResponse, subscriptionResponse] = await Promise.all([
        roomsAPI.getById(id),
        token ? subscriptionService.getCurrentPlan(token) : Promise.resolve(null)
      ]);
      
      setRoom(roomResponse.data);
      setUserSubscription(subscriptionResponse?.data);
    } catch (error) {
      console.error('Error loading room:', error);
      Alert.alert(t('errors.error'), t('errors.failed_to_load_room_details'));
    } finally {
      setLoading(false);
    }
  };

  const calculatePricing = () => {
    if (!room || !bookingData.check_in || !bookingData.check_out) return;
    
    const calculated = bookingService.calculateTotal(
      room, 
      bookingData.check_in, 
      bookingData.check_out
    );
    setPricing(calculated);
  };

  useEffect(() => {
    calculatePricing();
  }, [bookingData, room]);

  const handleBooking = async () => {
    // Validate inputs
    if (!bookingData.check_in || !bookingData.check_out) {
      Alert.alert(t('errors.error'), t('errors.select_checkin_checkout'));
      return;
    }

    if (!acceptTerms) {
      Alert.alert(t('errors.error'), t('errors.accept_terms'));
      return;
    }

    if (paymentMethod === 'mpesa' && !phoneNumber) {
      Alert.alert(t('errors.error'), t('errors.enter_mpesa_phone'));
      return;
    }

    // Check subscription limits
    if (userSubscription) {
      const usage = await subscriptionService.getUsage(token);
      if (subscriptionService.hasReachedLimit(userSubscription, usage.data, 'bookings')) {
        Alert.alert(t('errors.limit_reached'), t('errors.booking_limit_reached'));
        return;
      }
    }

    setProcessing(true);
    try {
      // Create booking
      const bookingPayload = {
        room_id: id,
        check_in: bookingData.check_in,
        check_out: bookingData.check_out,
        guests: bookingData.guests,
        special_requests: bookingData.special_requests,
        total_amount: pricing.total,
        phone_number: phoneNumber
      };

      const booking = await bookingService.createBooking(bookingPayload, token);
      
      // Process payment
      const paymentData = {
        ...bookingPayload,
        id: booking.data.id
      };

      const payment = await paymentService.processBookingPayment(
        paymentData, 
        paymentMethod, 
        token
      );

      Alert.alert(
        'Booking Confirmed!',
        'Your booking has been confirmed and payment initiated.',
        [
          {
            text: 'View Bookings',
            onPress: () => navigation.replace('MyBookings')
          }
        ]
      );
    } catch (error) {
      console.error('Booking error:', error);
      Alert.alert(t('errors.error'), error.message || t('errors.failed_complete_booking'));
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  if (!room) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Room not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft color={COLORS.cream} size={20} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Complete Booking</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Room Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Stay</Text>
          <View style={styles.roomSummary}>
            <Text style={styles.roomName}>{room.name}</Text>
            <Text style={styles.roomLocation}>{room.address}</Text>
            <Text style={styles.roomPrice}>${room.price_per_night} per night</Text>
          </View>
        </View>

        {/* Booking Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Check-in Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={bookingData.check_in}
              onChangeText={(text) => setBookingData({...bookingData, check_in: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Check-out Date</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              value={bookingData.check_out}
              onChangeText={(text) => setBookingData({...bookingData, check_out: text})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Number of Guests</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              keyboardType="numeric"
              value={bookingData.guests.toString()}
              onChangeText={(text) => setBookingData({...bookingData, guests: parseInt(text) || 1})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Special Requests (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Any special requests..."
              multiline
              numberOfLines={3}
              value={bookingData.special_requests}
              onChangeText={(text) => setBookingData({...bookingData, special_requests: text})}
            />
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          
          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'mpesa' && styles.selectedOption]}
            onPress={() => setPaymentMethod('mpesa')}
          >
            <Smartphone color={paymentMethod === 'mpesa' ? COLORS.cream : COLORS.silver} size={20} />
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>M-Pesa</Text>
              <Text style={styles.paymentDesc}>Pay with M-Pesa mobile money</Text>
            </View>
            <View style={[styles.radio, paymentMethod === 'mpesa' && styles.radioSelected]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.paymentOption, paymentMethod === 'card' && styles.selectedOption]}
            onPress={() => setPaymentMethod('card')}
          >
            <CreditCard color={paymentMethod === 'card' ? COLORS.cream : COLORS.silver} size={20} />
            <View style={styles.paymentInfo}>
              <Text style={styles.paymentTitle}>Credit/Debit Card</Text>
              <Text style={styles.paymentDesc}>Pay with your card</Text>
            </View>
            <View style={[styles.radio, paymentMethod === 'card' && styles.radioSelected]} />
          </TouchableOpacity>

          {paymentMethod === 'mpesa' && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>M-Pesa Phone Number</Text>
              <TextInput
                style={styles.input}
                placeholder="+254 XXX XXX XXX"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
              />
            </View>
          )}
        </View>

        {/* Pricing Breakdown */}
        {pricing && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Price Details</Text>
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>${room.price_per_night} x {pricing.nights} nights</Text>
              <Text style={styles.pricingValue}>${pricing.basePrice}</Text>
            </View>
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Service fee</Text>
              <Text style={styles.pricingValue}>${pricing.serviceFee}</Text>
            </View>
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Cleaning fee</Text>
              <Text style={styles.pricingValue}>${pricing.cleaningFee}</Text>
            </View>
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>Taxes</Text>
              <Text style={styles.pricingValue}>${pricing.taxes}</Text>
            </View>
            
            <View style={[styles.pricingRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{paymentService.formatAmount(pricing.total)}</Text>
            </View>
          </View>
        )}

        {/* Terms and Conditions */}
        <View style={styles.section}>
          <View style={styles.termsRow}>
            <Switch
              value={acceptTerms}
              onValueChange={setAcceptTerms}
              trackColor={{ false: COLORS.glass, true: COLORS.accent }}
              thumbColor={COLORS.cream}
            />
            <View style={styles.termsText}>
              <Text style={styles.termsLabel}>I agree to the </Text>
              <TouchableOpacity>
                <Text style={styles.termsLink}>Terms and Conditions</Text>
              </TouchableOpacity>
              <Text style={styles.termsLabel}> and </Text>
              <TouchableOpacity>
                <Text style={styles.termsLink}>Cancellation Policy</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Security Badge */}
        <View style={styles.securityBadge}>
          <ShieldCheck color={COLORS.accent} size={20} />
          <Text style={styles.securityText}>Your payment information is secure and encrypted</Text>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalPrice}>{pricing ? paymentService.formatAmount(pricing.total) : '$0'}</Text>
          <Text style={styles.totalLabel}>Total amount</Text>
        </View>
        <TouchableOpacity
          style={[styles.bookBtn, (!acceptTerms || processing) && styles.bookBtnDisabled]}
          onPress={handleBooking}
          disabled={!acceptTerms || processing}
        >
          {processing ? (
            <ActivityIndicator color={COLORS.cream} size="small" />
          ) : (
            <>
              <Text style={styles.bookBtnText}>Complete Booking</Text>
              <ChevronRight color={COLORS.cream} size={18} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: COLORS.silver, fontSize: 16 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 20, 
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(255,255,255,0.05)' 
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginLeft: 16 },
  content: { flex: 1, padding: 20 },
  section: { marginBottom: 32 },
  sectionTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  roomSummary: { backgroundColor: COLORS.glass, borderRadius: 16, padding: 16 },
  roomName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  roomLocation: { color: COLORS.silver, fontSize: 14, opacity: 0.6, marginBottom: 8 },
  roomPrice: { color: COLORS.accent, fontSize: 16, fontWeight: 'bold' },
  inputGroup: { marginBottom: 16 },
  label: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold', marginBottom: 8 },
  input: { 
    backgroundColor: COLORS.glass, 
    borderRadius: 12, 
    padding: 16, 
    color: COLORS.cream, 
    fontSize: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  textArea: { height: 80, textAlignVertical: 'top' },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  selectedOption: { borderColor: COLORS.accent, backgroundColor: 'rgba(235, 94, 40, 0.1)' },
  paymentInfo: { flex: 1, marginLeft: 16 },
  paymentTitle: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  paymentDesc: { color: COLORS.silver, fontSize: 12, opacity: 0.6 },
  radio: { 
    width: 20, 
    height: 20, 
    borderRadius: 10, 
    borderWidth: 2, 
    borderColor: COLORS.silver 
  },
  radioSelected: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  pricingRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  pricingLabel: { color: COLORS.silver, fontSize: 14 },
  pricingValue: { color: COLORS.cream, fontSize: 14 },
  totalRow: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', paddingTop: 12, marginTop: 8 },
  totalLabel: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  totalValue: { color: COLORS.accent, fontSize: 18, fontWeight: 'bold' },
  termsRow: { flexDirection: 'row', alignItems: 'flex-start' },
  termsText: { flex: 1, marginLeft: 12, flexDirection: 'row', flexWrap: 'wrap' },
  termsLabel: { color: COLORS.silver, fontSize: 14 },
  termsLink: { color: COLORS.accent, fontSize: 14, textDecorationLine: 'underline' },
  securityBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: 'rgba(34, 197, 94, 0.1)', 
    borderRadius: 12, 
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.2)'
  },
  securityText: { color: COLORS.cream, fontSize: 12, marginLeft: 8, flex: 1 },
  bottomBar: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    padding: 20, 
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    borderTopWidth: 1, 
    borderTopColor: 'rgba(255,255,255,0.05)' 
  },
  totalPrice: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  bookBtn: { 
    backgroundColor: COLORS.accent, 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingVertical: 16, 
    borderRadius: 20, 
    gap: 8 
  },
  bookBtnDisabled: { backgroundColor: COLORS.glass, opacity: 0.5 },
  bookBtnText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' }
});
