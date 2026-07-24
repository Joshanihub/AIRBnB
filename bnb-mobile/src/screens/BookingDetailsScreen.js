/**
 * Booking Details Screen - Complete booking information and management
 * Shows booking details, payment status, check-in/out actions, guest info
 */

import React, { useState, useEffect, useCallback } from 'react';import { Colors } from '../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Share,
  Linking,
  RefreshControl,
} from 'react-native';
import {
  ArrowLeft,
  Calendar,
  Users,
  MapPin,
  Phone,
  Mail,
  CreditCard,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  MessageCircle,
  Star,
  Shield,
  FileText,
  Download,
  Share2,
  Camera,
  Key,
  Bell,
  HelpCircle
} from 'lucide-react-native';

const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  success: Colors.success,
  error: Colors.error,
  warning: Colors.warning,
  info: Colors.info,
};

const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24 },
  fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
};

export default function BookingDetailsScreen({ navigation, route }) {
  const { bookingId } = route?.params || {};
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState(null);

  // Import services safely
  const bookingService = (() => {
    try {
      return require('../services/bookingService').bookingService;
    } catch (e) {
      return null;
    }
  })();

  const paymentService = (() => {
    try {
      return require('../services/paymentServiceEnhanced').paymentServiceEnhanced;
    } catch (e) {
      try {
        return require('../services/paymentService').paymentService;
      } catch (e2) {
        return null;
      }
    }
  })();

  // Fetch booking details
  const fetchBookingDetails = useCallback(async () => {
    if (!bookingId) return;

    try {
      if (bookingService) {
        const bookingData = await bookingService.getBookingById(bookingId);
        setBooking(bookingData);
        
        // Fetch payment status if payment exists
        if (bookingData.payment_id && paymentService) {
          const status = await paymentService.getPaymentStatus(bookingData.payment_id);
          setPaymentStatus(status);
        }
      }
    } catch (error) {
      console.error('Failed to fetch booking details:', error);
      Alert.alert('Error', 'Failed to load booking details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [bookingId, bookingService, paymentService]);

  useEffect(() => {
    fetchBookingDetails();
  }, [fetchBookingDetails]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookingDetails();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return COLORS.success;
      case 'pending':
        return COLORS.warning;
      case 'cancelled':
        return COLORS.error;
      case 'checked_in':
        return COLORS.info;
      case 'checked_out':
        return COLORS.silver;
      default:
        return COLORS.silver;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle size={20} color={getStatusColor(status)} />;
      case 'pending':
        return <Clock size={20} color={getStatusColor(status)} />;
      case 'cancelled':
        return <XCircle size={20} color={getStatusColor(status)} />;
      case 'checked_in':
        return <Key size={20} color={getStatusColor(status)} />;
      case 'checked_out':
        return <CheckCircle size={20} color={getStatusColor(status)} />;
      default:
        return <AlertTriangle size={20} color={getStatusColor(status)} />;
    }
  };

  const handleCheckIn = () => {
    Alert.alert(
      'Check-In Guest',
      'Confirm guest check-in?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Check In', 
          onPress: async () => {
            try {
              if (bookingService) {
                await bookingService.updateBookingStatus(bookingId, 'checked_in');
                await fetchBookingDetails();
                Alert.alert('Success', 'Guest checked in successfully');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to check in guest');
            }
          }
        }
      ]
    );
  };

  const handleCheckOut = () => {
    Alert.alert(
      'Check-Out Guest',
      'Confirm guest check-out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Check Out', 
          onPress: async () => {
            try {
              if (bookingService) {
                await bookingService.updateBookingStatus(bookingId, 'checked_out');
                await fetchBookingDetails();
                Alert.alert('Success', 'Guest checked out successfully');
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to check out guest');
            }
          }
        }
      ]
    );
  };

  const handleContactGuest = (type) => {
    const guest = booking?.users;
    if (!guest) return;

    if (type === 'phone' && guest.phone) {
      Linking.openURL(`tel:${guest.phone}`);
    } else if (type === 'email' && guest.email) {
      Linking.openURL(`mailto:${guest.email}`);
    } else if (type === 'message') {
      Alert.alert('Message Guest', 'Messaging feature coming soon');
    }
  };

  const handleShareBooking = async () => {
    if (!booking) return;

    try {
      const message = `Booking Details:\n` +
        `Property: ${booking.rooms?.name}\n` +
        `Guest: ${booking.users?.name}\n` +
        `Dates: ${new Date(booking.check_in).toLocaleDateString()} - ${new Date(booking.check_out).toLocaleDateString()}\n` +
        `Status: ${booking.status}\n` +
        `Total: ${paymentService ? paymentService.formatAmount(booking.total_amount / 100) : `$${(booking.total_amount / 100).toFixed(2)}`}`;

      await Share.share({
        message,
        title: 'Booking Details'
      });
    } catch (error) {
      console.error('Failed to share booking:', error);
    }
  };

  const handleViewReceipt = () => {
    Alert.alert('Receipt', 'Receipt download feature coming soon');
  };

  const handleRequestPayment = () => {
    Alert.alert('Payment Request', 'Payment request feature coming soon');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation?.goBack()}
          >
            <ArrowLeft color={COLORS.cream} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Booking Details</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Loading booking details...</Text>
        </View>
      </View>
    );
  }

  if (!booking) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => navigation?.goBack()}
          >
            <ArrowLeft color={COLORS.cream} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Booking Details</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <View style={styles.errorContainer}>
          <AlertTriangle color={COLORS.error} size={48} />
          <Text style={styles.errorTitle}>Booking Not Found</Text>
          <Text style={styles.errorText}>The booking details could not be loaded.</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={fetchBookingDetails}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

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
        <Text style={styles.headerTitle}>Booking Details</Text>
        <TouchableOpacity onPress={handleShareBooking}>
          <Share2 color={COLORS.cream} size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />
        }
      >
        {/* Property Info */}
        <View style={styles.section}>
          <View style={styles.propertyCard}>
            <Image 
              source={{ uri: booking.rooms?.images?.[0] || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400' }}
              style={styles.propertyImage}
              accessible={true}
              accessibilityLabel="Property image"
            />
            <View style={styles.propertyInfo}>
              <Text style={styles.propertyName}>{booking.rooms?.name}</Text>
              <View style={styles.propertyLocation}>
                <MapPin size={14} color={COLORS.silver} />
                <Text style={styles.propertyLocationText}>{booking.rooms?.location}</Text>
              </View>
              <Text style={styles.propertyPrice}>
                {paymentService ? paymentService.formatAmount(booking.rooms?.price_per_night || 0) : `$${booking.rooms?.price_per_night || 0}`}/night
              </Text>
            </View>
          </View>
        </View>

        {/* Booking Status */}
        <View style={styles.section}>
          <View style={styles.statusCard}>
            <View style={styles.statusHeader}>
              {getStatusIcon(booking.status)}
              <View style={styles.statusInfo}>
                <Text style={styles.statusText}>Booking Status</Text>
                <Text style={[styles.statusValue, { color: getStatusColor(booking.status) }]}>
                  {booking.status?.replace('_', ' ').toUpperCase()}
                </Text>
              </View>
            </View>
            
            <View style={styles.statusDetails}>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Booking ID</Text>
                <Text style={styles.statusValue}>#{booking.id}</Text>
              </View>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Booked on</Text>
                <Text style={styles.statusValue}>
                  {new Date(booking.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Guest Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guest Information</Text>
          <View style={styles.guestCard}>
            <View style={styles.guestHeader}>
              <View style={styles.guestAvatar}>
                <Text style={styles.guestAvatarText}>
                  {booking.users?.name?.charAt(0)?.toUpperCase() || 'G'}
                </Text>
              </View>
              <View style={styles.guestInfo}>
                <Text style={styles.guestName}>{booking.users?.name}</Text>
                <Text style={styles.guestEmail}>{booking.users?.email}</Text>
                {booking.users?.phone && (
                  <Text style={styles.guestPhone}>{booking.users.phone}</Text>
                )}
              </View>
            </View>
            
            <View style={styles.guestActions}>
              <TouchableOpacity 
                style={styles.guestActionButton}
                onPress={() => handleContactGuest('phone')}
              >
                <Phone size={16} color={COLORS.accent} />
                <Text style={styles.guestActionText}>Call</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.guestActionButton}
                onPress={() => handleContactGuest('email')}
              >
                <Mail size={16} color={COLORS.accent} />
                <Text style={styles.guestActionText}>Email</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.guestActionButton}
                onPress={() => handleContactGuest('message')}
              >
                <MessageCircle size={16} color={COLORS.accent} />
                <Text style={styles.guestActionText}>Message</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Booking Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Calendar size={20} color={COLORS.accent} />
              </View>
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Check-in</Text>
                <Text style={styles.detailValue}>
                  {new Date(booking.check_in).toLocaleDateString()} at 3:00 PM
                </Text>
              </View>
            </View>
            
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Calendar size={20} color={COLORS.accent} />
              </View>
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Check-out</Text>
                <Text style={styles.detailValue}>
                  {new Date(booking.check_out).toLocaleDateString()} at 11:00 AM
                </Text>
              </View>
            </View>
            
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Users size={20} color={COLORS.accent} />
              </View>
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Guests</Text>
                <Text style={styles.detailValue}>{booking.guest_count} guests</Text>
              </View>
            </View>
            
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Clock size={20} color={COLORS.accent} />
              </View>
              <View style={styles.detailInfo}>
                <Text style={styles.detailLabel}>Nights</Text>
                <Text style={styles.detailValue}>
                  {Math.ceil((new Date(booking.check_out) - new Date(booking.check_in)) / (1000 * 60 * 60 * 24))} nights
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Payment Information */}
        {paymentStatus && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Information</Text>
            <View style={styles.paymentCard}>
              <View style={styles.paymentHeader}>
                <CreditCard size={20} color={COLORS.accent} />
                <Text style={styles.paymentTitle}>Payment Status</Text>
              </View>
              
              <View style={styles.paymentStatus}>
                {getStatusIcon(paymentStatus.status)}
                <Text style={[styles.paymentStatusText, { color: getStatusColor(paymentStatus.status) }]}>
                  {paymentService.getPaymentStatusDescription(paymentStatus.status).text}
                </Text>
              </View>
              
              <View style={styles.paymentDetails}>
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Total Amount</Text>
                  <Text style={styles.paymentValue}>
                    {paymentService.formatAmount(booking.total_amount / 100)}
                  </Text>
                </View>
                <View style={styles.paymentRow}>
                  <Text style={styles.paymentLabel}>Payment Method</Text>
                  <Text style={styles.paymentValue}>
                    {booking.payment_method === 'mpesa' ? 'M-Pesa' : 'Credit/Debit Card'}
                  </Text>
                </View>
                {paymentStatus.timestamp && (
                  <View style={styles.paymentRow}>
                    <Text style={styles.paymentLabel}>Paid on</Text>
                    <Text style={styles.paymentValue}>
                      {new Date(paymentStatus.timestamp).toLocaleDateString()}
                    </Text>
                  </View>
                )}
              </View>
              
              <TouchableOpacity 
                style={styles.receiptButton}
                onPress={handleViewReceipt}
              >
                <Download size={16} color={COLORS.accent} />
                <Text style={styles.receiptButtonText}>Download Receipt</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.section}>
          <View style={styles.actionContainer}>
            {booking.status === 'confirmed' && (
              <TouchableOpacity 
                style={styles.checkInButton}
                onPress={handleCheckIn}
              >
                <Key size={20} color={COLORS.cream} />
                <Text style={styles.checkInButtonText}>Check In Guest</Text>
              </TouchableOpacity>
            )}
            
            {booking.status === 'checked_in' && (
              <TouchableOpacity 
                style={styles.checkOutButton}
                onPress={handleCheckOut}
              >
                <CheckCircle size={20} color={COLORS.cream} />
                <Text style={styles.checkOutButtonText}>Check Out Guest</Text>
              </TouchableOpacity>
            )}
            
            {booking.status === 'pending' && (
              <TouchableOpacity 
                style={styles.paymentButton}
                onPress={handleRequestPayment}
              >
                <CreditCard size={20} color={COLORS.cream} />
                <Text style={styles.paymentButtonText}>Request Payment</Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity 
              style={styles.helpButton}
              onPress={() => Alert.alert('Help', 'Contact support for assistance with this booking')}
            >
              <HelpCircle size={20} color={COLORS.accent} />
              <Text style={styles.helpButtonText}>Get Help</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    marginTop: spacing.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  errorTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  errorText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  retryButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.xl,
  },
  retryButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.md,
  },
  propertyCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  propertyImage: {
    width: 100,
    height: 100,
  },
  propertyInfo: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'center',
  },
  propertyName: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.xs,
  },
  propertyLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  propertyLocationText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginLeft: spacing.xs,
  },
  propertyPrice: {
    color: COLORS.accent,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
  },
  statusCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusInfo: {
    marginLeft: spacing.md,
    flex: 1,
  },
  statusText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
  statusValue: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  statusDetails: {
    gap: spacing.sm,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
  guestCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  guestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  guestAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.accent,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  guestAvatarText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  guestInfo: {
    flex: 1,
  },
  guestName: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.xs,
  },
  guestEmail: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.xs,
  },
  guestPhone: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
  guestActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  guestActionButton: {
    alignItems: 'center',
    padding: spacing.sm,
  },
  guestActionText: {
    color: COLORS.accent,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xs,
  },
  detailsCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    gap: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(235, 94, 40, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
  detailValue: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
  },
  paymentCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  paymentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  paymentTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
    marginLeft: spacing.md,
  },
  paymentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  paymentStatusText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.sm,
    marginLeft: spacing.md,
  },
  paymentDetails: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  paymentLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
  paymentValue: {
    color: COLORS.cream,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  receiptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(235, 94, 40, 0.15)',
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(235, 94, 40, 0.3)',
  },
  receiptButtonText: {
    color: COLORS.accent,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing.sm,
  },
  actionContainer: {
    gap: spacing.md,
  },
  checkInButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.success,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  checkInButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing.sm,
  },
  checkOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.info,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  checkOutButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing.sm,
  },
  paymentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.warning,
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  paymentButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing.sm,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  helpButtonText: {
    color: COLORS.accent,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginLeft: spacing.sm,
  },
});
