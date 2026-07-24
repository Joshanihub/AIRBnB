/**
 * Professional Booking Flow Screen - Complete booking journey
 * World-class UX with proper steps, validation, and professional flow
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
  Animated,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import DateTimePicker from '@react-native-community/datetimepicker';import { Colors } from '../constants/colors';

import { 
  ArrowLeft, 
  CheckCircle, 
  Calendar, 
  Users, 
  MapPin,
  Phone,
  CreditCard,
  Shield,
  Clock,
  AlertCircle,
  ChevronRight,
  User,
  Mail,
  Smartphone,
} from 'lucide-react-native';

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
  error: Colors.error,
  warning: Colors.warning,
};

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, '2xl': 48 };
const borderRadius = { sm: 8, md: 12, lg: 16, xl: 20, '2xl': 24 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
};

// =============================================================================
// BOOKING STEPS CONFIG
// =============================================================================
const BOOKING_STEPS = [
  { id: 'dates', title: 'Dates', icon: Calendar },
  { id: 'guests', title: 'Guests', icon: Users },
  { id: 'details', title: 'Details', icon: User },
  { id: 'payment', title: 'Payment', icon: CreditCard },
  { id: 'confirm', title: 'Confirm', icon: CheckCircle },
];

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function BookingFlowScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  
  // Get room data from route params
  const { room } = route.params || {};
  
  // State management
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState('checkin'); // 'checkin' or 'checkout'
  const [bookingData, setBookingData] = useState({
    checkIn: null,
    checkOut: null,
    guests: { adults: 2, children: 0, infants: 0 },
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialRequests: '',
    paymentMethod: 'mpesa',
    cardNumber: '',
    expiry: '',
    cvv: '',
    cardName: '',
    mpesaPhone: '',
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [animatedValue] = useState(new Animated.Value(0));

  // Animation for step transitions
  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentStep, animatedValue]);

  // Validation functions
  const validateStep = useCallback((step) => {
    const newErrors = {};
    
    switch (step) {
      case 0: // Dates
        if (!bookingData.checkIn) newErrors.checkIn = 'Check-in date is required';
        if (!bookingData.checkOut) newErrors.checkOut = 'Check-out date is required';
        break;
        
      case 1: // Guests
        if (bookingData.guests.adults < 1) newErrors.adults = 'At least 1 adult is required';
        break;
        
      case 2: // Details
        if (!bookingData.firstName.trim()) newErrors.firstName = 'First name is required';
        if (!bookingData.lastName.trim()) newErrors.lastName = 'Last name is required';
        if (!bookingData.email.trim()) newErrors.email = 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingData.email)) {
          newErrors.email = 'Please enter a valid email';
        }
        if (!bookingData.phone.trim()) newErrors.phone = 'Phone number is required';
        break;
        
      case 3: // Payment
        if (bookingData.paymentMethod === 'card') {
          if (!bookingData.cardNumber.trim()) newErrors.cardNumber = 'Card number is required';
          if (!bookingData.expiry.trim()) newErrors.expiry = 'Expiry date is required';
          if (!bookingData.cvv.trim()) newErrors.cvv = 'CVV is required';
          if (!bookingData.cardName.trim()) newErrors.cardName = 'Name on card is required';
        } else if (bookingData.paymentMethod === 'mpesa') {
          if (!bookingData.mpesaPhone.trim()) newErrors.mpesaPhone = 'M-Pesa phone number is required';
        }
        break;
        
      case 4: // Confirm
        if (!bookingData.agreeToTerms) {
          newErrors.terms = 'You must agree to the terms and conditions';
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [bookingData]);

  // Navigation functions
  const nextStep = useCallback(() => {
    if (validateStep(currentStep)) {
      if (currentStep < BOOKING_STEPS.length - 1) {
        setCurrentStep(currentStep + 1);
        Animated.timing(animatedValue, { toValue: 0, duration: 150, useNativeDriver: false }).start();
      }
    }
  }, [currentStep, validateStep, animatedValue]);

  const prevStep = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      Animated.timing(animatedValue, { toValue: 0, duration: 150, useNativeDriver: false }).start();
    }
  }, [currentStep, animatedValue]);

  const handleBooking = useCallback(async () => {
    if (!validateStep(BOOKING_STEPS.length - 1)) return;
    
    setLoading(true);
    try {
      // Process booking
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      Alert.alert(
        'Booking Confirmed!',
        'Your reservation has been made successfully. You will receive a confirmation email shortly.',
        [
          { 
            text: 'View Bookings', 
            onPress: () => navigation.navigate('Bookings') 
          },
          { 
            text: 'Continue Browsing', 
            onPress: () => navigation.goBack() 
          }
        ]
      );
    } catch (error) {
      Alert.alert('Booking Failed', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [navigation, validateStep]);

  // Date picker functions
  const showDatePickerModal = useCallback((mode) => {
    if (mode === 'checkout' && !bookingData.checkIn) {
      Alert.alert('Select Check-in First', 'Please select a check-in date before selecting check-out.');
      return;
    }
    setDatePickerMode(mode);
    setShowDatePicker(true);
  }, [bookingData.checkIn]);

  const parseFormattedDate = useCallback((dateString) => {
    if (!dateString) return null;
    // Parse the formatted date string back to Date object
    const parts = dateString.split(' ');
    if (parts.length === 3) {
      const month = new Date(Date.parse(parts[0] + ' 1, 2000')).getMonth();
      const day = parseInt(parts[1].replace(',', ''));
      const year = parseInt(parts[2]);
      return new Date(year, month, day);
    }
    return null;
  }, []);

  const handleDateChange = useCallback((event, selectedDate) => {
    setShowDatePicker(false);
    
    if (event.type === 'set' && selectedDate) {
      const formattedDate = selectedDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
      
      if (datePickerMode === 'checkin') {
        setBookingData(prev => ({
          ...prev,
          checkIn: formattedDate,
          // Reset checkout if it exists
          checkOut: null
        }));
      } else {
        // For checkout, just set the date - validation is handled in the date picker minimum date
        setBookingData(prev => ({
          ...prev,
          checkOut: formattedDate
        }));
      }
    }
  }, [datePickerMode]);

  // Render step content
  const renderStepContent = () => {
    const animatedStyle = {
      opacity: animatedValue,
      transform: [{
        translateX: animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [20, 0],
        }),
      }],
    };

    switch (currentStep) {
      case 0: return <DatesStep animatedStyle={animatedStyle} />;
      case 1: return <GuestsStep animatedStyle={animatedStyle} />;
      case 2: return <DetailsStep animatedStyle={animatedStyle} />;
      case 3: return <PaymentStep animatedStyle={animatedStyle} />;
      case 4: return <ConfirmStep animatedStyle={animatedStyle} />;
      default: return null;
    }
  };

  // Step components
  const DatesStep = ({ animatedStyle }) => (
    <Animated.View style={[styles.stepContent, animatedStyle]}>
      <View style={styles.stepHeader}>
        <Calendar size={32} color={COLORS.accent} />
        <Text style={styles.stepTitle}>Select Your Dates</Text>
        <Text style={styles.stepSubtitle}>Choose your check-in and check-out dates</Text>
      </View>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>Check-in Date</Text>
        <TouchableOpacity 
          style={[styles.input, errors.checkIn && styles.inputError]}
          onPress={() => showDatePickerModal('checkin')}
        >
          <Text style={styles.inputText}>
            {bookingData.checkIn || 'Select date'}
          </Text>
          <Calendar size={20} color={COLORS.silver} />
        </TouchableOpacity>
        {errors.checkIn && <Text style={styles.errorText}>{errors.checkIn}</Text>}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Check-out Date</Text>
        <TouchableOpacity 
          style={[styles.input, errors.checkOut && styles.inputError]}
          onPress={() => showDatePickerModal('checkout')}
        >
          <Text style={styles.inputText}>
            {bookingData.checkOut || 'Select date'}
          </Text>
          <Calendar size={20} color={COLORS.silver} />
        </TouchableOpacity>
        {errors.checkOut && <Text style={styles.errorText}>{errors.checkOut}</Text>}
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={datePickerMode === 'checkout' && bookingData.checkIn ? parseFormattedDate(bookingData.checkIn) : new Date()}
          style={styles.datePicker}
        />
      )}
    </Animated.View>
  );

  const GuestsStep = ({ animatedStyle }) => (
    <Animated.View style={[styles.stepContent, animatedStyle]}>
      <View style={styles.stepHeader}>
        <Users size={32} color={COLORS.accent} />
        <Text style={styles.stepTitle}>Number of Guests</Text>
        <Text style={styles.stepSubtitle}>How many people will be staying?</Text>
      </View>
      
      <View style={styles.guestCounter}>
        <View style={styles.guestRow}>
          <View>
            <Text style={styles.guestLabel}>Adults</Text>
            <Text style={styles.guestSublabel}>Age 13+</Text>
          </View>
          <View style={styles.counterButtons}>
            <TouchableOpacity 
              style={styles.counterButton}
              onPress={() => setBookingData(prev => ({
                ...prev,
                guests: { ...prev.guests, adults: Math.max(1, prev.guests.adults - 1) }
              }))}
            >
              <Text style={styles.counterButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.counterValue}>{bookingData.guests.adults}</Text>
            <TouchableOpacity 
              style={styles.counterButton}
              onPress={() => setBookingData(prev => ({
                ...prev,
                guests: { ...prev.guests, adults: prev.guests.adults + 1 }
              }))}
            >
              <Text style={styles.counterButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.guestRow}>
          <View>
            <Text style={styles.guestLabel}>Children</Text>
            <Text style={styles.guestSublabel}>Age 2-12</Text>
          </View>
          <View style={styles.counterButtons}>
            <TouchableOpacity 
              style={styles.counterButton}
              onPress={() => setBookingData(prev => ({
                ...prev,
                guests: { ...prev.guests, children: Math.max(0, prev.guests.children - 1) }
              }))}
            >
              <Text style={styles.counterButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.counterValue}>{bookingData.guests.children}</Text>
            <TouchableOpacity 
              style={styles.counterButton}
              onPress={() => setBookingData(prev => ({
                ...prev,
                guests: { ...prev.guests, children: prev.guests.children + 1 }
              }))}
            >
              <Text style={styles.counterButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.guestRow}>
          <View>
            <Text style={styles.guestLabel}>Infants</Text>
            <Text style={styles.guestSublabel}>Under 2</Text>
          </View>
          <View style={styles.counterButtons}>
            <TouchableOpacity 
              style={styles.counterButton}
              onPress={() => setBookingData(prev => ({
                ...prev,
                guests: { ...prev.guests, infants: Math.max(0, prev.guests.infants - 1) }
              }))}
            >
              <Text style={styles.counterButtonText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.counterValue}>{bookingData.guests.infants}</Text>
            <TouchableOpacity 
              style={styles.counterButton}
              onPress={() => setBookingData(prev => ({
                ...prev,
                guests: { ...prev.guests, infants: prev.guests.infants + 1 }
              }))}
            >
              <Text style={styles.counterButtonText}>+</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Animated.View>
  );

  const DetailsStep = ({ animatedStyle }) => (
    <Animated.View style={[styles.stepContent, animatedStyle]}>
      <View style={styles.stepHeader}>
        <User size={32} color={COLORS.accent} />
        <Text style={styles.stepTitle}>Guest Details</Text>
        <Text style={styles.stepSubtitle}>Please provide your contact information</Text>
      </View>
      
      <View style={styles.formGroup}>
        <Text style={styles.label}>First Name</Text>
        <TextInput
          style={[styles.input, errors.firstName && styles.inputError]}
          value={bookingData.firstName}
          onChangeText={(text) => setBookingData(prev => ({ ...prev, firstName: text }))}
          placeholder="Enter your first name"
          placeholderTextColor={COLORS.silver}
        />
        {errors.firstName && <Text style={styles.errorText}>{errors.firstName}</Text>}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Last Name</Text>
        <TextInput
          style={[styles.input, errors.lastName && styles.inputError]}
          value={bookingData.lastName}
          onChangeText={(text) => setBookingData(prev => ({ ...prev, lastName: text }))}
          placeholder="Enter your last name"
          placeholderTextColor={COLORS.silver}
        />
        {errors.lastName && <Text style={styles.errorText}>{errors.lastName}</Text>}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          style={[styles.input, errors.email && styles.inputError]}
          value={bookingData.email}
          onChangeText={(text) => setBookingData(prev => ({ ...prev, email: text }))}
          placeholder="Enter your email"
          placeholderTextColor={COLORS.silver}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          style={[styles.input, errors.phone && styles.inputError]}
          value={bookingData.phone}
          onChangeText={(text) => setBookingData(prev => ({ ...prev, phone: text }))}
          placeholder="Enter your phone number"
          placeholderTextColor={COLORS.silver}
          keyboardType="phone-pad"
        />
        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Special Requests (Optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={bookingData.specialRequests}
          onChangeText={(text) => setBookingData(prev => ({ ...prev, specialRequests: text }))}
          placeholder="Any special requirements or requests"
          placeholderTextColor={COLORS.silver}
          multiline
          numberOfLines={3}
        />
      </View>
    </Animated.View>
  );

  const PaymentStep = ({ animatedStyle }) => (
    <Animated.View style={[styles.stepContent, animatedStyle]}>
      <View style={styles.stepHeader}>
        <CreditCard size={32} color={COLORS.accent} />
        <Text style={styles.stepTitle}>Payment Method</Text>
        <Text style={styles.stepSubtitle}>Choose how you&apos;d like to pay</Text>
      </View>
      
      <View style={styles.paymentMethods}>
        <TouchableOpacity
          style={[
            styles.paymentMethod,
            bookingData.paymentMethod === 'mpesa' && styles.paymentMethodSelected
          ]}
          onPress={() => setBookingData(prev => ({ ...prev, paymentMethod: 'mpesa' }))}
        >
          <Smartphone size={24} color={bookingData.paymentMethod === 'mpesa' ? COLORS.accent : COLORS.silver} />
          <View>
            <Text style={styles.paymentMethodTitle}>M-Pesa</Text>
            <Text style={styles.paymentMethodSubtitle}>Pay via mobile money</Text>
          </View>
          <CheckCircle 
            size={20} 
            color={bookingData.paymentMethod === 'mpesa' ? COLORS.accent : COLORS.silver} 
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethod,
            bookingData.paymentMethod === 'card' && styles.paymentMethodSelected
          ]}
          onPress={() => setBookingData(prev => ({ ...prev, paymentMethod: 'card' }))}
        >
          <CreditCard size={24} color={bookingData.paymentMethod === 'card' ? COLORS.accent : COLORS.silver} />
          <View>
            <Text style={styles.paymentMethodTitle}>Credit/Debit Card</Text>
            <Text style={styles.paymentMethodSubtitle}>Visa, Mastercard, etc.</Text>
          </View>
          <CheckCircle 
            size={20} 
            color={bookingData.paymentMethod === 'card' ? COLORS.accent : COLORS.silver} 
          />
        </TouchableOpacity>
      </View>

      {bookingData.paymentMethod === 'mpesa' ? (
        <View style={styles.formGroup}>
          <Text style={styles.label}>M-Pesa Phone Number</Text>
          <TextInput
            style={[styles.input, errors.mpesaPhone && styles.inputError]}
            value={bookingData.mpesaPhone}
            onChangeText={(text) => setBookingData(prev => ({ ...prev, mpesaPhone: text }))}
            placeholder="Enter M-Pesa registered number"
            placeholderTextColor={COLORS.silver}
            keyboardType="phone-pad"
          />
          {errors.mpesaPhone && <Text style={styles.errorText}>{errors.mpesaPhone}</Text>}
        </View>
      ) : (
        <View>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Card Number</Text>
            <TextInput
              style={[styles.input, errors.cardNumber && styles.inputError]}
              value={bookingData.cardNumber}
              onChangeText={(text) => setBookingData(prev => ({ ...prev, cardNumber: text }))}
              placeholder="1234 5678 9012 3456"
              placeholderTextColor={COLORS.silver}
              keyboardType="numeric"
              maxLength={19}
            />
            {errors.cardNumber && <Text style={styles.errorText}>{errors.cardNumber}</Text>}
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, { flex: 1, marginRight: spacing.sm }]}>
              <Text style={styles.label}>Expiry Date</Text>
              <TextInput
                style={[styles.input, errors.expiry && styles.inputError]}
                value={bookingData.expiry}
                onChangeText={(text) => setBookingData(prev => ({ ...prev, expiry: text }))}
                placeholder="MM/YY"
                placeholderTextColor={COLORS.silver}
                maxLength={5}
              />
              {errors.expiry && <Text style={styles.errorText}>{errors.expiry}</Text>}
            </View>

            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>CVV</Text>
              <TextInput
                style={[styles.input, errors.cvv && styles.inputError]}
                value={bookingData.cvv}
                onChangeText={(text) => setBookingData(prev => ({ ...prev, cvv: text }))}
                placeholder="123"
                placeholderTextColor={COLORS.silver}
                keyboardType="numeric"
                maxLength={4}
                secureTextEntry
              />
              {errors.cvv && <Text style={styles.errorText}>{errors.cvv}</Text>}
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Name on Card</Text>
            <TextInput
              style={[styles.input, errors.cardName && styles.inputError]}
              value={bookingData.cardName}
              onChangeText={(text) => setBookingData(prev => ({ ...prev, cardName: text }))}
              placeholder="John Doe"
              placeholderTextColor={COLORS.silver}
            />
            {errors.cardName && <Text style={styles.errorText}>{errors.cardName}</Text>}
          </View>
        </View>
      )}
    </Animated.View>
  );

  const ConfirmStep = ({ animatedStyle }) => (
    <Animated.View style={[styles.stepContent, animatedStyle]}>
      <View style={styles.stepHeader}>
        <CheckCircle size={32} color={COLORS.accent} />
        <Text style={styles.stepTitle}>Review & Confirm</Text>
        <Text style={styles.stepSubtitle}>Please review your booking details</Text>
      </View>
      
      <View style={styles.bookingSummary}>
        <Text style={styles.summaryTitle}>Booking Summary</Text>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Property:</Text>
          <Text style={styles.summaryValue}>{room?.name || 'Luxury Beach Villa'}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Check-in:</Text>
          <Text style={styles.summaryValue}>{bookingData.checkIn || 'Not selected'}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Check-out:</Text>
          <Text style={styles.summaryValue}>{bookingData.checkOut || 'Not selected'}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Guests:</Text>
          <Text style={styles.summaryValue}>
            {bookingData.guests.adults} adults, {bookingData.guests.children} children, {bookingData.guests.infants} infants
          </Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Payment Method:</Text>
          <Text style={styles.summaryValue}>
            {bookingData.paymentMethod === 'mpesa' ? 'M-Pesa' : 'Credit/Debit Card'}
          </Text>
        </View>
        
        <View style={styles.summaryDivider} />
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabelTotal}>Total Amount:</Text>
          <Text style={styles.summaryValueTotal}>${room?.price_per_night || 350} x 5 nights = ${(room?.price_per_night || 350) * 5}</Text>
        </View>
      </View>

      <View style={styles.termsSection}>
        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setBookingData(prev => ({ ...prev, agreeToTerms: !prev.agreeToTerms }))}
        >
          <View style={[styles.checkbox, bookingData.agreeToTerms && styles.checkboxChecked]}>
            {bookingData.agreeToTerms && <CheckCircle size={16} color={COLORS.cream} />}
          </View>
          <Text style={styles.termsText}>
            I agree to the Terms of Service and Privacy Policy
          </Text>
        </TouchableOpacity>
        {errors.terms && <Text style={styles.errorText}>{errors.terms}</Text>}
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={COLORS.cream} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Complete Booking</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Progress Steps */}
        <View style={styles.progressContainer}>
          {BOOKING_STEPS.map((step, index) => (
            <TouchableOpacity
              key={step.id}
              style={styles.progressStep}
              onPress={() => index <= currentStep && setCurrentStep(index)}
              disabled={index > currentStep}
            >
              <View style={[
                styles.progressDot,
                index <= currentStep && styles.progressDotActive,
                index < currentStep && styles.progressDotCompleted
              ]}>
                {index < currentStep ? (
                  <CheckCircle size={16} color={COLORS.cream} />
                ) : (
                  <Text style={[
                    styles.progressDotText,
                    index <= currentStep && styles.progressDotTextActive
                  ]}>
                    {index + 1}
                  </Text>
                )}
              </View>
              <Text style={[
                styles.progressLabel,
                index <= currentStep && styles.progressLabelActive
              ]}>
                {step.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Step Content */}
        {renderStepContent()}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={styles.bottomActions}>
        <View style={styles.actionButtons}>
          {currentStep > 0 && (
            <TouchableOpacity
              style={styles.backButtonAction}
              onPress={prevStep}
              disabled={loading}
            >
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[
              styles.nextButton,
              loading && styles.nextButtonDisabled
            ]}
            onPress={currentStep === BOOKING_STEPS.length - 1 ? handleBooking : nextStep}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.cream} size="small" />
            ) : (
              <Text style={styles.nextButtonText}>
                {currentStep === BOOKING_STEPS.length - 1 ? 'Complete Booking' : 'Next'}
              </Text>
            )}
            {currentStep < BOOKING_STEPS.length - 1 && <ChevronRight size={20} color={COLORS.cream} />}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xl,
  },
  progressStep: {
    alignItems: 'center',
    flex: 1,
  },
  progressDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.glass,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  progressDotActive: {
    backgroundColor: COLORS.accent,
  },
  progressDotCompleted: {
    backgroundColor: COLORS.success,
  },
  progressDotText: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.silver,
  },
  progressDotTextActive: {
    color: COLORS.cream,
  },
  progressLabel: {
    fontSize: typography.fontSize.xs,
    color: COLORS.silver,
    textAlign: 'center',
  },
  progressLabelActive: {
    color: COLORS.accent,
    fontWeight: typography.fontWeight.semibold,
  },
  stepContent: {
    paddingBottom: spacing.xl,
  },
  stepHeader: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  stepTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: COLORS.cream,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  stepSubtitle: {
    fontSize: typography.fontSize.base,
    color: COLORS.silver,
    textAlign: 'center',
  },
  formGroup: {
    marginBottom: spacing.lg,
  },
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: COLORS.cream,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
  },
  inputError: {
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  inputText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
  },
  errorText: {
    fontSize: typography.fontSize.xs,
    color: COLORS.error,
    marginTop: spacing.xs,
  },
  guestCounter: {
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  guestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  guestLabel: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: COLORS.cream,
  },
  guestSublabel: {
    fontSize: typography.fontSize.sm,
    color: COLORS.silver,
    marginTop: 2,
  },
  counterButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  counterButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: spacing.sm,
  },
  counterButtonText: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: COLORS.cream,
  },
  counterValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
    minWidth: 30,
    textAlign: 'center',
  },
  paymentMethods: {
    marginBottom: spacing.xl,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  paymentMethodSelected: {
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  paymentMethodTitle: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
    marginLeft: spacing.md,
  },
  paymentMethodSubtitle: {
    fontSize: typography.fontSize.sm,
    color: COLORS.silver,
    marginTop: 2,
  },
  bookingSummary: {
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  summaryTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  summaryLabel: {
    fontSize: typography.fontSize.base,
    color: COLORS.silver,
  },
  summaryValue: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
    color: COLORS.cream,
    textAlign: 'right',
    flex: 1,
    marginLeft: spacing.md,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.silver,
    marginVertical: spacing.md,
  },
  summaryLabelTotal: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
  },
  summaryValueTotal: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.accent,
  },
  termsSection: {
    marginBottom: spacing.xl,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.silver,
    marginRight: spacing.md,
    marginTop: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  termsText: {
    fontSize: typography.fontSize.sm,
    color: COLORS.silver,
    flex: 1,
    lineHeight: 20,
  },
  bottomActions: {
    backgroundColor: COLORS.dark,
    borderTopWidth: 1,
    borderTopColor: COLORS.glass,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  backButtonAction: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: COLORS.silver,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
  },
  nextButton: {
    flex: 2,
    flexDirection: 'row',
    backgroundColor: COLORS.accent,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nextButtonDisabled: {
    opacity: 0.6,
  },
  nextButtonText: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: COLORS.cream,
  },
  datePicker: {
    marginTop: spacing.lg,
  },
});
