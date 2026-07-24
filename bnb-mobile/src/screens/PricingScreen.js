/**
 * PricingScreen - Host Pricing Strategy Management
 * Matches frontend design with full feature parity
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  TextInput,
} from 'react-native';
import {
  DollarSign, TrendingUp, Save, RefreshCw, CheckCircle, AlertCircle,
  Loader2, Info, Zap, ChevronRight
} from 'lucide-react-native';
import { hostAPI } from '../services/api';
import { Colors } from '../constants/colors';

const { width } = Dimensions.get('window');

// THEME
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

const spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32 };

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIconBox, { backgroundColor: `${color}20` }]}>
        <Icon color={color} size={18} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function PricingScreen({ navigation, route }) {
  const propertyId = route?.params?.propertyId;
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState(null);
  
  const [form, setForm] = useState({
    price_per_night: 0,
    cleaning_fee: 0,
    currency: 'USD',
    smart_pricing_enabled: false,
    base_price: 0,
    min_price: 0,
    max_price: 0,
  });
  
  const [stats, setStats] = useState(null);
  
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };
  
  const loadData = useCallback(async () => {
    try {
      if (!propertyId) {
        setStats({ avg_booking_value: 0, total_bookings: 0, occupancy_rate: 0, avg_daily_rate: 0 });
        return;
      }

      const [propertiesRes, bookingsRes] = await Promise.all([
        hostAPI.getProperties(),
        hostAPI.getPropertyBookings(propertyId).catch(() => ({ data: [] })),
      ]);
      const property = (propertiesRes.data || []).find((item) => String(item.id) === String(propertyId));
      const bookings = Array.isArray(bookingsRes.data) ? bookingsRes.data : [];
      const totalRevenue = bookings.reduce((sum, booking) => sum + Number(booking.total_amount || booking.total_price || 0), 0);
      const avgBookingValue = bookings.length ? Math.round(totalRevenue / bookings.length) : 0;
      const pricePerNight = Number(property?.price_per_night || 0);

      setForm({
        price_per_night: pricePerNight,
        cleaning_fee: Number(property?.cleaning_fee || 0),
        currency: property?.currency || 'USD',
        smart_pricing_enabled: Boolean(property?.smart_pricing_enabled),
        base_price: Number(property?.base_price || pricePerNight),
        min_price: Number(property?.min_price || 0),
        max_price: Number(property?.max_price || 0),
      });
      setStats({
        avg_booking_value: avgBookingValue,
        total_bookings: bookings.length,
        occupancy_rate: 0,
        avg_daily_rate: pricePerNight,
      });
    } catch (err) {
      if (__DEV__) {
        console.warn('Pricing unavailable:', err?.message || err);
      }
      setStats({ avg_booking_value: 0, total_bookings: 0, occupancy_rate: 0, avg_daily_rate: 0 });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [propertyId]);
  
  useEffect(() => { loadData(); }, [loadData]);
  
  const handleSave = async () => {
    setSaving(true);
    try {
      if (!propertyId) {
        throw new Error('Missing property id');
      }

      await hostAPI.updateProperty(propertyId, form);
      showToast('Pricing updated successfully!');
    } catch (err) {
      showToast('Failed to save pricing', 'error');
    } finally {
      setSaving(false);
    }
  };
  
  const estimatedGuestTotal = form.price_per_night + form.cleaning_fee + 25;
  const hostEarning = Math.round(form.price_per_night * 0.97);
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading pricing...</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      {/* Toast */}
      {toast && (
        <View style={[styles.toast, { backgroundColor: toast.type === 'success' ? COLORS.success : COLORS.error }]}>
          {toast.type === 'success' ? <CheckCircle color={COLORS.cream} size={16} /> : <AlertCircle color={COLORS.cream} size={16} />}
          <Text style={styles.toastText}>{toast.message}</Text>
        </View>
      )}
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={COLORS.accent} />}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Pricing Strategy</Text>
            <Text style={styles.headerSubtitle}>Set rates, fees, and smart pricing</Text>
          </View>
          <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={saving}>
            {saving ? <ActivityIndicator color={COLORS.cream} size="small" /> : <Save color={COLORS.cream} size={18} />}
            <Text style={styles.saveButtonText}>{saving ? 'Saving...' : 'Save'}</Text>
          </TouchableOpacity>
        </View>
        
        {/* Stats */}
        {stats && (
          <View style={styles.statsGrid}>
            <StatCard label="Avg Booking" value={`$${stats.avg_booking_value}`} icon={DollarSign} color={COLORS.success} />
            <StatCard label="Bookings" value={stats.total_bookings} icon={TrendingUp} color={COLORS.info} />
            <StatCard label="Occupancy" value={`${stats.occupancy_rate}%`} icon={TrendingUp} color={COLORS.warning} />
            <StatCard label="Daily Rate" value={`$${stats.avg_daily_rate}`} icon={DollarSign} color={COLORS.accent} />
          </View>
        )}
        
        {/* Base Pricing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Base Pricing</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Currency</Text>
            <View style={styles.pickerContainer}>
              <TouchableOpacity style={styles.picker}>
                <Text style={styles.pickerText}>{form.currency}</Text>
                <ChevronRight color={COLORS.silver} size={16} />
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Price per Night *</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputPrefix}>{form.currency}</Text>
              <TextInput
                style={styles.input}
                value={form.price_per_night.toString()}
                onChangeText={(text) => setForm(prev => ({ ...prev, price_per_night: parseInt(text) || 0 }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={`${COLORS.silver}40`}
              />
            </View>
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Cleaning Fee</Text>
            <View style={styles.inputRow}>
              <Text style={styles.inputPrefix}>{form.currency}</Text>
              <TextInput
                style={styles.input}
                value={form.cleaning_fee.toString()}
                onChangeText={(text) => setForm(prev => ({ ...prev, cleaning_fee: parseInt(text) || 0 }))}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={`${COLORS.silver}40`}
              />
            </View>
          </View>
        </View>
        
        {/* Smart Pricing */}
        <View style={styles.section}>
          <View style={styles.smartPricingHeader}>
            <View style={styles.smartPricingInfo}>
              <Zap color={COLORS.accent} size={22} />
              <View style={styles.smartPricingText}>
                <Text style={styles.smartPricingTitle}>Smart Pricing</Text>
                <Text style={styles.smartPricingDesc}>Demand-based pricing guidance</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.toggle, form.smart_pricing_enabled && styles.toggleActive]}
              onPress={() => setForm(prev => ({ ...prev, smart_pricing_enabled: !prev.smart_pricing_enabled }))}
            >
              <View style={[styles.toggleDot, form.smart_pricing_enabled && styles.toggleDotActive]} />
            </TouchableOpacity>
          </View>
          
          {form.smart_pricing_enabled && (
            <View style={styles.smartPricingConfig}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Minimum Price</Text>
                <View style={styles.inputRow}>
                  <Text style={styles.inputPrefix}>{form.currency}</Text>
                  <TextInput
                    style={styles.input}
                    value={form.min_price.toString()}
                    onChangeText={(text) => setForm(prev => ({ ...prev, min_price: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Maximum Price</Text>
                <View style={styles.inputRow}>
                  <Text style={styles.inputPrefix}>{form.currency}</Text>
                  <TextInput
                    style={styles.input}
                    value={form.max_price.toString()}
                    onChangeText={(text) => setForm(prev => ({ ...prev, max_price: parseInt(text) || 0 }))}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <View style={styles.infoBox}>
                <Info color={COLORS.accent} size={16} />
                <Text style={styles.infoText}>Smart pricing adjusts your nightly rate based on local demand, seasonality, events, and competitor pricing.</Text>
              </View>
            </View>
          )}
        </View>
        
        {/* Price Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Guest Sees (1 night)</Text>
          
          <View style={styles.priceBreakdown}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>{form.currency} {form.price_per_night} × 1 night</Text>
              <Text style={styles.priceValue}>{form.currency} {form.price_per_night}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Cleaning fee</Text>
              <Text style={styles.priceValue}>{form.currency} {form.cleaning_fee}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Service fee</Text>
              <Text style={styles.priceValue}>{form.currency} 25</Text>
            </View>
            <View style={[styles.priceRow, styles.priceTotal]}>
              <Text style={styles.priceTotalLabel}>Total</Text>
              <Text style={styles.priceTotalValue}>{form.currency} {estimatedGuestTotal}</Text>
            </View>
          </View>
        </View>
        
        {/* Host Earning */}
        <View style={styles.earningCard}>
          <Text style={styles.earningLabel}>You Earn</Text>
          <Text style={styles.earningValue}>{form.currency} {hostEarning}</Text>
          <Text style={styles.earningSub}>Per night after 3% platform fee</Text>
        </View>
        
        {/* Save Button */}
        <TouchableOpacity style={styles.mainSaveButton} onPress={handleSave} disabled={saving}>
          {saving ? <ActivityIndicator color={COLORS.cream} size="small" /> : <Save color={COLORS.cream} size={18} />}
          <Text style={styles.mainSaveButtonText}>{saving ? 'Saving...' : 'Save Pricing'}</Text>
        </TouchableOpacity>
        
        <View style={styles.bottomSpacing} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  loadingText: { marginTop: spacing[3], color: COLORS.silver, fontSize: 14 },
  toast: { position: 'absolute', top: spacing[6], right: spacing[6], flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingHorizontal: spacing[4], paddingVertical: spacing[3], borderRadius: borderRadius.xl, zIndex: 1000 },
  toastText: { color: COLORS.cream, fontSize: 13, fontWeight: '600' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: spacing[6], paddingTop: spacing[8], paddingBottom: spacing[4] },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.cream, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 14, color: COLORS.silver, opacity: 0.6, marginTop: spacing[1] },
  saveButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.accent, paddingHorizontal: spacing[4], paddingVertical: spacing[3], borderRadius: borderRadius.xl, gap: spacing[2] },
  saveButtonText: { color: COLORS.cream, fontSize: 14, fontWeight: '600' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing[4], gap: spacing[3], marginBottom: spacing[6] },
  statCard: { width: (width - spacing[4] * 2 - spacing[3]) / 2, backgroundColor: COLORS.glass, borderRadius: borderRadius.xl, padding: spacing[4], flexDirection: 'row', alignItems: 'center', gap: spacing[3], borderLeftWidth: 3 },
  statIconBox: { width: 36, height: 36, borderRadius: borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  statContent: { flex: 1 },
  statLabel: { fontSize: 10, color: COLORS.silver, opacity: 0.6, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '600' },
  statValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.cream, marginTop: 2 },
  section: { marginHorizontal: spacing[6], marginBottom: spacing[6] },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.cream, marginBottom: spacing[4] },
  inputGroup: { marginBottom: spacing[4] },
  inputLabel: { fontSize: 12, color: COLORS.silver, opacity: 0.6, marginBottom: spacing[2], textTransform: 'uppercase', letterSpacing: 1 },
  pickerContainer: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: borderRadius.xl, backgroundColor: 'rgba(255,255,255,0.05)' },
  picker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing[4] },
  pickerText: { color: COLORS.cream, fontSize: 16 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: borderRadius.xl, backgroundColor: 'rgba(255,255,255,0.05)', overflow: 'hidden' },
  inputPrefix: { paddingHorizontal: spacing[4], color: COLORS.silver, fontSize: 16, fontWeight: '600' },
  input: { flex: 1, padding: spacing[4], color: COLORS.cream, fontSize: 16 },
  smartPricingHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.glass, padding: spacing[4], borderRadius: borderRadius.xl, marginBottom: spacing[4] },
  smartPricingInfo: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  smartPricingText: {},
  smartPricingTitle: { fontSize: 14, fontWeight: 'bold', color: COLORS.cream },
  smartPricingDesc: { fontSize: 12, color: COLORS.silver, opacity: 0.5 },
  toggle: { width: 48, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', padding: 2 },
  toggleActive: { backgroundColor: COLORS.accent },
  toggleDot: { width: 24, height: 24, borderRadius: 12, backgroundColor: COLORS.cream },
  toggleDotActive: { transform: [{ translateX: 20 }] },
  smartPricingConfig: { marginTop: spacing[4] },
  infoBox: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing[3], backgroundColor: `${COLORS.accent}10`, borderLeftWidth: 3, borderLeftColor: COLORS.accent, padding: spacing[4], borderRadius: borderRadius.lg },
  infoText: { flex: 1, fontSize: 12, color: COLORS.silver, lineHeight: 18 },
  priceBreakdown: { backgroundColor: COLORS.glass, borderRadius: borderRadius.xl, padding: spacing[4] },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing[3] },
  priceLabel: { fontSize: 13, color: COLORS.silver },
  priceValue: { fontSize: 13, color: COLORS.cream, fontWeight: '500' },
  priceTotal: { marginTop: spacing[2], paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', marginBottom: 0 },
  priceTotalLabel: { fontSize: 15, fontWeight: 'bold', color: COLORS.cream },
  priceTotalValue: { fontSize: 15, fontWeight: 'bold', color: COLORS.accent },
  earningCard: { marginHorizontal: spacing[6], backgroundColor: `${COLORS.success}10`, borderWidth: 1, borderColor: `${COLORS.success}20`, borderRadius: borderRadius.xl, padding: spacing[5], alignItems: 'center' },
  earningLabel: { fontSize: 12, color: COLORS.silver, opacity: 0.6, marginBottom: spacing[2] },
  earningValue: { fontSize: 36, fontWeight: 'bold', color: COLORS.success },
  earningSub: { fontSize: 12, color: COLORS.silver, opacity: 0.5, marginTop: spacing[1] },
  mainSaveButton: { marginHorizontal: spacing[6], flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.accent, paddingVertical: spacing[5], borderRadius: borderRadius.xl, gap: spacing[2], marginTop: spacing[4] },
  mainSaveButtonText: { color: COLORS.cream, fontSize: 16, fontWeight: '600' },
  bottomSpacing: { height: spacing[16] },
});
