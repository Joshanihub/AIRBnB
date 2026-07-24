/**
 * Payment Status Screen - Real-time payment tracking
 * Shows payment progress, status updates, and actions
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';import { Colors } from '../constants/colors';

import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Refresh, 
  AlertTriangle,
  ArrowRight,
  Phone,
  CreditCard,
  Smartphone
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

export default function PaymentStatusScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  
  const { 
    status = 'processing',
    bookingId = `BNB-${Date.now()}`,
    roomName = 'Luxury Beach Villa',
    totalPrice = 1750,
    paymentMethod = 'mpesa',
    error = null,
    checkIn,
    checkOut
  } = route?.params || {};

  const [refreshing, setRefreshing] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(status);

  useEffect(() => {
    // Simulate status updates for demo
    if (status === 'processing') {
      const timer = setTimeout(() => {
        setCurrentStatus('success');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'success':
        return {
          icon: <CheckCircle size={64} color={COLORS.success} />,
          title: 'Payment Successful!',
          subtitle: `Your booking ${bookingId} is confirmed`,
          color: COLORS.success,
          bgColor: 'rgba(34, 197, 94, 0.1)',
        };
      case 'failed':
        return {
          icon: <XCircle size={64} color={COLORS.error} />,
          title: 'Payment Failed',
          subtitle: error || 'Payment could not be processed',
          color: COLORS.error,
          bgColor: 'rgba(239, 68, 68, 0.1)',
        };
      case 'processing':
      default:
        return {
          icon: <Clock size={64} color={COLORS.warning} />,
          title: 'Processing Payment',
          subtitle: 'Please wait while we confirm your payment',
          color: COLORS.warning,
          bgColor: 'rgba(245, 158, 11, 0.1)',
        };
    }
  };

  const statusConfig = getStatusConfig(currentStatus);

  const getPaymentMethodIcon = () => {
    switch (paymentMethod) {
      case 'card':
        return <CreditCard size={20} color={COLORS.silver} />;
      case 'mpesa':
      default:
        return <Smartphone size={20} color={COLORS.silver} />;
    }
  };

  const handlePrimaryAction = () => {
    if (currentStatus === 'success') {
      navigation?.navigate('BookingDetails', { bookingId });
    } else if (currentStatus === 'failed') {
      navigation?.goBack(); // Go back to checkout to retry
    }
  };

  const handleSecondaryAction = () => {
    if (currentStatus === 'success') {
      navigation?.navigate('Bookings');
    } else if (currentStatus === 'failed') {
      navigation?.navigate('Home');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Select date';
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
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
        <Text style={styles.headerTitle}>Payment Status</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={COLORS.accent} />
        }
      >
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: statusConfig.bgColor }]}>
          <View style={styles.statusIcon}>
            {statusConfig.icon}
          </View>
          <Text style={[styles.statusTitle, { color: statusConfig.color }]}>
            {statusConfig.title}
          </Text>
          <Text style={styles.statusSubtitle}>
            {statusConfig.subtitle}
          </Text>
          
          {currentStatus === 'processing' && (
            <View style={styles.progressContainer}>
              <ActivityIndicator size="small" color={COLORS.warning} />
              <Text style={styles.progressText}>Checking payment status...</Text>
            </View>
          )}
        </View>

        {/* Booking Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Booking Details</Text>
          <View style={styles.detailCard}>
            <Text style={styles.roomName}>{roomName}</Text>
            <Text style={styles.bookingId}>Booking ID: {bookingId}</Text>
            
            {checkIn && checkOut && (
              <View style={styles.dateRow}>
                <Text style={styles.dateLabel}>
                  {formatDate(checkIn)} - {formatDate(checkOut)}
                </Text>
              </View>
            )}
            
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Total Paid</Text>
              <Text style={styles.priceValue}>${totalPrice}</Text>
            </View>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          <View style={styles.paymentCard}>
            <View style={styles.paymentMethodRow}>
              {getPaymentMethodIcon()}
              <Text style={styles.paymentMethodText}>
                {paymentMethod === 'card' ? 'Credit/Debit Card' : 'M-Pesa'}
              </Text>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <TouchableOpacity 
            style={[styles.actionButton, styles.primaryButton]}
            onPress={handlePrimaryAction}
          >
            <Text style={styles.primaryButtonText}>
              {currentStatus === 'success' ? 'View Booking' : 'Try Again'}
            </Text>
            <ArrowRight color={COLORS.cream} size={20} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionButton, styles.secondaryButton]}
            onPress={handleSecondaryAction}
          >
            <Text style={styles.secondaryButtonText}>
              {currentStatus === 'success' ? 'View All Bookings' : 'Back to Home'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Help Section */}
        {currentStatus === 'failed' && (
          <View style={styles.section}>
            <View style={styles.helpCard}>
              <AlertTriangle size={20} color={COLORS.warning} />
              <View style={styles.helpContent}>
                <Text style={styles.helpTitle}>Need Help?</Text>
                <Text style={styles.helpText}>
                  If you continue to experience issues, please contact our support team.
                </Text>
                <TouchableOpacity style={styles.contactButton}>
                  <Phone size={16} color={COLORS.accent} />
                  <Text style={styles.contactButtonText}>Contact Support</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  backButton: { padding: spacing.sm },
  headerTitle: { 
    color: COLORS.cream, 
    fontSize: typography.fontSize.xl, 
    fontWeight: typography.fontWeight.bold 
  },
  content: { flex: 1, paddingHorizontal: spacing.lg },
  
  // Status Card
  statusCard: {
    borderRadius: borderRadius['2xl'],
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  statusIcon: {
    marginBottom: spacing.lg,
  },
  statusTitle: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  statusSubtitle: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },

  // Section Styles
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.md,
  },

  // Booking Details
  detailCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
  },
  roomName: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.xs,
  },
  bookingId: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.md,
  },
  dateRow: {
    marginBottom: spacing.md,
  },
  dateLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  priceLabel: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
  },
  priceValue: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },

  // Payment Method
  paymentCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
  },
  paymentMethodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  paymentMethodText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
  },

  // Actions
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    marginBottom: spacing.md,
  },
  primaryButton: {
    backgroundColor: COLORS.accent,
  },
  primaryButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginRight: spacing.sm,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  secondaryButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
  },

  // Help Section
  helpCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  helpContent: {
    flex: 1,
  },
  helpTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing.xs,
  },
  helpText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
  },
  contactButtonText: {
    color: COLORS.accent,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
});
