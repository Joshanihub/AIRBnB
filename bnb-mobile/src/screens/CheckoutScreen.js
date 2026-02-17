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
import { ArrowLeft, ChevronRight } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { roomsAPI, bookingsAPI, paymentsAPI } from '../services/api'; // Use our main API services

// A simple date validator
const isValidDate = (dateString) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateString.match(regex)) return false;
    const date = new Date(dateString);
    const timestamp = date.getTime();
    if (typeof timestamp !== 'number' || Number.isNaN(timestamp)) return false;
    return date.toISOString().startsWith(dateString);
};

export default function CheckoutScreen({ route, navigation }) {
  const { roomId } = route.params; // Renamed for clarity
  const { token, user } = useAuth();
  const { formatPrice, t } = useTranslation();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  
  const [phoneNumber, setPhoneNumber] = useState(user?.phone || '');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [pricing, setPricing] = useState(null);

  useEffect(() => {
    const loadRoomDetails = async () => {
      try {
        const roomResponse = await roomsAPI.getById(roomId);
        setRoom(roomResponse.data);
      } catch (error) {
        console.error('Error loading room:', error);
        Alert.alert('Error', 'Failed to load room details.');
      } finally {
        setLoading(false);
      }
    };
    loadRoomDetails();
  }, [roomId]);

  useEffect(() => {
    if (room && isValidDate(checkIn) && isValidDate(checkOut)) {
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      if (start < end) {
        const nights = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        
        // Dynamic pricing calculation based on real-world factors
        const calculateDynamicPrice = (basePrice, checkIn, nights) => {
          let totalPrice = 0;
          const checkInDate = new Date(checkIn);
          
          for (let i = 0; i < nights; i++) {
            const currentDate = new Date(checkInDate);
            currentDate.setDate(checkInDate.getDate() + i);
            
            let dailyRate = basePrice;
            
            // Weekend pricing (Friday-Sunday)
            const dayOfWeek = currentDate.getDay();
            if (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0) {
              dailyRate *= 1.25; // 25% weekend premium
            }
            
            // Seasonal pricing
            const month = currentDate.getMonth() + 1;
            if (month >= 6 && month <= 8) {
              // Summer months (June-August)
              dailyRate *= 1.4; // 40% summer premium
            } else if (month === 12 || month === 1 || month === 2) {
              // Winter months (December-February)
              dailyRate *= 1.3; // 30% winter premium
            } else if (month >= 3 && month <= 5) {
              // Spring months (March-May)
              dailyRate *= 1.15; // 15% spring premium
            }
            
            // Holiday pricing (simplified - major holidays)
            const isHoliday = checkIfHoliday(currentDate);
            if (isHoliday) {
              dailyRate *= 1.5; // 50% holiday premium
            }
            
            // Last-minute booking (within 3 days)
            const daysUntilCheckIn = Math.ceil((currentDate - new Date()) / (1000 * 60 * 60 * 24));
            if (daysUntilCheckIn <= 3 && daysUntilCheckIn >= 0) {
              dailyRate *= 0.9; // 10% last-minute discount
            }
            
            // Early booking discount (30+ days in advance)
            if (daysUntilCheckIn >= 30) {
              dailyRate *= 0.95; // 5% early booking discount
            }
            
            // Length of stay discount (7+ nights)
            if (nights >= 7) {
              dailyRate *= 0.9; // 10% weekly discount
            } else if (nights >= 30) {
              dailyRate *= 0.8; // 20% monthly discount
            }
            
            totalPrice += dailyRate;
          }
          
          return Math.round(totalPrice);
        };
        
        // Helper function to check if date is a major holiday
        const checkIfHoliday = (date) => {
          const month = date.getMonth() + 1;
          const day = date.getDate();
          
          // Major holidays (simplified)
          const holidays = [
            { month: 12, day: 25 }, // Christmas
            { month: 1, day: 1 },  // New Year
            { month: 7, day: 4 },  // Independence Day
            { month: 11, day: 11 }, // Veterans Day
          ];
          
          return holidays.some(holiday => holiday.month === month && holiday.day === day);
        };
        
        const dynamicBasePrice = calculateDynamicPrice(room.price_per_night, checkIn, nights);
        const cleaningFee = room.cleaning_fee || Math.round(room.price_per_night * 0.15); // 15% of base price
        const serviceFee = Math.round(dynamicBasePrice * 0.12); // 12% service fee
        const taxes = Math.round(dynamicBasePrice * 0.08); // 8% taxes
        const total = dynamicBasePrice + cleaningFee + serviceFee + taxes;
        
        setPricing({ 
          nights, 
          basePrice: dynamicBasePrice, 
          originalBasePrice: room.price_per_night * nights,
          cleaningFee, 
          serviceFee, 
          taxes,
          total 
        });
      } else {
        setPricing(null);
      }
    } else {
      setPricing(null);
    }
  }, [checkIn, checkOut, room]);

  const handleBooking = async () => {
    if (!isValidDate(checkIn) || !isValidDate(checkOut) || new Date(checkIn) >= new Date(checkOut)) {
      return Alert.alert('Invalid Dates', 'Please select valid check-in and check-out dates.');
    }
    if (!acceptTerms) {
      return Alert.alert('Terms', 'You must agree to the terms and conditions.');
    }
    if (!phoneNumber) {
      return Alert.alert('Payment', 'Please enter your M-Pesa phone number.');
    }

    setProcessing(true);
    try {
      // Step 1: Create the pending booking
      const bookingPayload = {
        room_id: roomId,
        check_in: new Date(checkIn).toISOString(),
        check_out: new Date(checkOut).toISOString(),
        guests: guests,
      };

      const bookingResponse = await bookingsAPI.create(bookingPayload, token);
      const newBooking = bookingResponse.data;

      // Step 2: Initiate the M-Pesa payment for the new booking
      const paymentPayload = {
        booking_id: newBooking.id,
        phone: phoneNumber,
      };

      await paymentsAPI.initiateMpesa(paymentPayload, token);

      Alert.alert(
        'Check Your Phone',
        'A payment request has been sent to your phone. Please complete the transaction to confirm your booking.',
        [{ text: 'OK', onPress: () => navigation.getParent?.()?.navigate('Bookings') }]
      );
    } catch (error) {
      console.error('Booking error:', error.response ? error.response.data : error.message);
      const errorMessage = error.response?.data?.message || 'An unexpected error occurred.';
      Alert.alert('Booking Failed', errorMessage);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.accent} /></View>;
  }
  if (!room) {
    return <View style={styles.center}><Text style={styles.errorText}>Room not found</Text></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}><ArrowLeft color={COLORS.cream} size={20} /></TouchableOpacity>
        <Text style={styles.headerTitle}>{t('booking.confirm_pay') || 'Confirm and Pay'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('booking.your_stay_at', { propertyName: room.name }) || `Your Stay at ${room.name}`}</Text>
          <TextInput style={styles.input} placeholder={t('booking.check_in') || 'Check-in Date (YYYY-MM-DD)'} value={checkIn} onChangeText={setCheckIn} />
          <TextInput style={styles.input} placeholder={t('booking.check_out') || 'Check-out Date (YYYY-MM-DD)'} value={checkOut} onChangeText={setCheckOut} />
          <TextInput style={styles.input} placeholder={t('booking.guests') || 'Number of Guests'} keyboardType="numeric" value={String(guests)} onChangeText={(t) => setGuests(parseInt(t) || 1)} />
        </View>

        {pricing && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('booking.price_details') || 'Price Details'}</Text>
            
            {/* Show original vs dynamic pricing if different */}
            {pricing.originalBasePrice !== pricing.basePrice && (
              <View style={styles.pricingRow}>
                <Text style={styles.pricingLabel}>{`${formatPrice(room.price_per_night, room.currency)} x ${pricing.nights} ${t('booking.nights') || 'nights'} (Base)`}</Text>
                <Text style={[styles.pricingValue, { textDecorationLine: 'line-through', color: COLORS.silver }]}>{formatPrice(pricing.originalBasePrice, room.currency)}</Text>
              </View>
            )}
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>
                {pricing.originalBasePrice !== pricing.basePrice ? 
                  `${formatPrice(Math.round(pricing.basePrice / pricing.nights), room.currency)} x ${pricing.nights} ${t('booking.nights') || 'nights'} (Dynamic)` :
                  `${formatPrice(room.price_per_night, room.currency)} x ${pricing.nights} ${t('booking.nights') || 'nights'}`
                }
              </Text>
              <Text style={styles.pricingValue}>{formatPrice(pricing.basePrice, room.currency)}</Text>
            </View>
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>{t('booking.cleaning_fee') || 'Cleaning fee'}</Text>
              <Text style={styles.pricingValue}>{formatPrice(pricing.cleaningFee, room.currency)}</Text>
            </View>
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>{t('booking.service_fee') || 'Service fee (12%)'}</Text>
              <Text style={styles.pricingValue}>{formatPrice(pricing.serviceFee, room.currency)}</Text>
            </View>
            
            <View style={styles.pricingRow}>
              <Text style={styles.pricingLabel}>{t('booking.taxes') || 'Taxes (8%)'}</Text>
              <Text style={styles.pricingValue}>{formatPrice(pricing.taxes, room.currency)}</Text>
            </View>
            
            {/* Show savings if applicable */}
            {pricing.originalBasePrice > pricing.basePrice && (
              <View style={styles.savingsRow}>
                <Text style={styles.savingsLabel}>{t('booking.dynamic_savings') || 'Dynamic Pricing Savings'}</Text>
                <Text style={styles.savingsValue}>-{formatPrice(pricing.originalBasePrice - pricing.basePrice, room.currency)}</Text>
              </View>
            )}
            
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>{t('booking.total') || 'Total'}</Text>
              <Text style={styles.totalValue}>{formatPrice(pricing.total, room.currency)}</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('booking.mpesa_payment') || 'Pay with M-Pesa'}</Text>
          <TextInput style={styles.input} placeholder="e.g., 254712345678" value={phoneNumber} onChangeText={setPhoneNumber} keyboardType="phone-pad" />
        </View>

        <View style={styles.termsRow}>
          <Switch value={acceptTerms} onValueChange={setAcceptTerms} trackColor={{ false: COLORS.glass, true: COLORS.accent }} thumbColor={COLORS.cream} />
          <Text style={styles.termsLabel}>{t('booking.agree_terms') || 'I agree to the Terms and Cancellation Policy.'}</Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.totalPrice}>{pricing ? formatPrice(pricing.total, room.currency) : '...'}</Text>
          <Text style={styles.priceLabel}>{t('booking.total_price') || 'Total Price'}</Text>
        </View>
        <TouchableOpacity style={[styles.bookBtn, (!acceptTerms || processing || !pricing) && styles.bookBtnDisabled]} onPress={handleBooking} disabled={!acceptTerms || processing || !pricing}>
          {processing ? <ActivityIndicator color={COLORS.cream} /> : <Text style={styles.bookBtnText}>{t('booking.confirm_pay') || 'Confirm and Pay'}</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: COLORS.dark },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
    errorText: { color: 'red' },
    header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingBottom: 15, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
    backBtn: { padding: 5 },
    headerTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold', marginLeft: 15 },
    content: { padding: 20 },
    section: { marginBottom: 25 },
    sectionTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
    input: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: 15, color: COLORS.cream, fontSize: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginBottom: 10 },
    pricingRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    pricingLabel: { color: COLORS.silver, fontSize: 16 },
    pricingValue: { color: COLORS.cream, fontSize: 16 },
    savingsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, padding: 8, backgroundColor: 'rgba(34, 197, 94, 0.1)', borderRadius: 8 },
    savingsLabel: { color: '#22c55e', fontSize: 16, fontWeight: '500' },
    savingsValue: { color: '#22c55e', fontSize: 16, fontWeight: 'bold' },
    totalRow: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 10, marginTop: 5 },
    totalLabel: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
    totalValue: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
    termsRow: { flexDirection: 'row', alignItems: 'center', padding: 10, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10 },
    termsLabel: { color: COLORS.silver, fontSize: 14, marginLeft: 10, flex: 1 },
    bottomBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingBottom: Platform.OS === 'ios' ? 40 : 20 },
    totalPrice: { color: COLORS.cream, fontSize: 22, fontWeight: 'bold' },
    priceLabel: { color: COLORS.silver, opacity: 0.7 },
    bookBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 20, paddingVertical: 15, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 10 },
    bookBtnDisabled: { backgroundColor: COLORS.silver, opacity: 0.5 },
    bookBtnText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 }
});
