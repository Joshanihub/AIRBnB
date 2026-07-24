/**
 * CalendarScreen - Host Calendar for Availability Management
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
  Modal,
  TextInput,
} from 'react-native';
import {
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, DollarSign,
  Users, Lock, Unlock, CheckCircle, XCircle, Clock, TrendingUp,
  Settings, Download, Info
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
  purple: '#8B5CF6',
};

const spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 16: 64 };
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

function CalendarDay({ date, data, isToday, isSelected, onPress }) {
  const isBooked = data?.bookingId;
  const isBlocked = data?.notes && !isBooked;
  
  let bgColor = 'transparent';
  if (isSelected) bgColor = `${COLORS.accent}30`;
  else if (isBooked) bgColor = `${COLORS.error}20`;
  else if (isBlocked) bgColor = `${COLORS.warning}20`;
  
  return (
    <TouchableOpacity
      style={[styles.calendarDay, { backgroundColor: bgColor, borderColor: isToday ? COLORS.accent : 'transparent' }]}
      onPress={() => onPress(date)}
    >
      <Text style={[styles.calendarDayText, { color: COLORS.cream }]}>{date.getDate()}</Text>
      {data?.price && <Text style={styles.calendarDayPrice}>${data.price}</Text>}
      {(isBooked || isBlocked) && (
        <View style={[styles.indicatorDot, { backgroundColor: isBooked ? COLORS.error : COLORS.warning }]} />
      )}
    </TouchableOpacity>
  );
}

function DayDetailModal({ visible, date, data, onClose, onBlock, onUnblock, onSetPrice }) {
  const [price, setPrice] = useState(data?.price?.toString() || '');
  const [loading, setLoading] = useState(false);
  
  if (!visible || !date) return null;
  
  const isBooked = data?.bookingId;
  const isBlocked = data?.notes && !isBooked;
  
  const formatDate = (d) => d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{formatDate(date)}</Text>
            <TouchableOpacity onPress={onClose}><XCircle color={COLORS.silver} size={24} /></TouchableOpacity>
          </View>
          
          <View style={styles.statusSection}>
            <View style={[styles.statusBadge, { backgroundColor: isBooked ? `${COLORS.error}20` : isBlocked ? `${COLORS.warning}20` : `${COLORS.success}20` }]}>
              {isBooked ? <><Lock color={COLORS.error} size={16} /><Text style={[styles.statusText, { color: COLORS.error }]}>Booked</Text></> :
               isBlocked ? <><Lock color={COLORS.warning} size={16} /><Text style={[styles.statusText, { color: COLORS.warning }]}>Blocked</Text></> :
               <><Unlock color={COLORS.success} size={16} /><Text style={[styles.statusText, { color: COLORS.success }]}>Available</Text></>}
            </View>
          </View>
          
          {isBooked && data?.guestName && (
            <View style={styles.bookingInfo}>
              <Users color={COLORS.silver} size={18} />
              <View style={styles.bookingInfoContent}>
                <Text style={styles.bookingLabel}>Guest</Text>
                <Text style={styles.bookingValue}>{data.guestName}</Text>
              </View>
            </View>
          )}
          
          {!isBooked && (
            <View style={styles.priceSection}>
              <Text style={styles.priceLabel}>Price per night</Text>
              <View style={styles.priceInput}>
                <Text style={styles.currencySymbol}>$</Text>
                <TextInput style={styles.priceTextInput} value={price} onChangeText={setPrice} keyboardType="numeric" placeholder="0" placeholderTextColor={`${COLORS.silver}40`} />
              </View>
              <TouchableOpacity style={styles.setPriceButton} onPress={() => { onSetPrice(date, parseFloat(price)); onClose(); }}>
                <Text style={styles.setPriceButtonText}>Update Price</Text>
              </TouchableOpacity>
            </View>
          )}
          
          <View style={styles.modalActions}>
            {!isBooked && !isBlocked && (
              <TouchableOpacity style={styles.blockButton} onPress={() => { onBlock(date); onClose(); }}>
                <Lock color={COLORS.warning} size={18} />
                <Text style={styles.blockButtonText}>Block Date</Text>
              </TouchableOpacity>
            )}
            {isBlocked && (
              <TouchableOpacity style={styles.unblockButton} onPress={() => { onUnblock(date); onClose(); }}>
                <Unlock color={COLORS.success} size={18} />
                <Text style={styles.unblockButtonText}>Unblock Date</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function CalendarScreen({ navigation, route }) {
  const propertyId = route?.params?.propertyId;
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [calendarData, setCalendarData] = useState({});
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const loadData = useCallback(async () => {
    try {
      if (!propertyId) {
        setCalendarData({});
        setStats({ occupancyRate: 0, totalRevenue: 0, availableNights: 0, bookedNights: 0 });
        return;
      }

      const response = await hostAPI.getPropertyBookings(propertyId);
      const bookings = Array.isArray(response.data) ? response.data : [];
      const nextCalendarData = {};
      let bookedNights = 0;
      let totalRevenue = 0;

      bookings.forEach((booking) => {
        const start = new Date(booking.check_in);
        const end = new Date(booking.check_out);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return;

        totalRevenue += Number(booking.total_amount || booking.total_price || 0);

        for (let date = new Date(start); date < end; date.setDate(date.getDate() + 1)) {
          bookedNights += 1;
          nextCalendarData[date.toDateString()] = {
            date: date.toISOString(),
            isAvailable: false,
            price: booking.nightly_rate || booking.Room?.price_per_night,
            bookingId: booking.id,
            guestName: booking.users?.name || booking.user?.name || 'Guest',
          };
        }
      });

      const daysInCurrentMonth = getDaysInMonth(currentDate);
      setCalendarData(nextCalendarData);
      setStats({
        occupancyRate: daysInCurrentMonth ? Math.round((bookedNights / daysInCurrentMonth) * 100) : 0,
        totalRevenue,
        availableNights: Math.max(daysInCurrentMonth - bookedNights, 0),
        bookedNights,
      });
    } catch (err) {
      if (__DEV__) {
        console.warn('Calendar unavailable:', err?.message || err);
      }
      setCalendarData({});
      setStats({ occupancyRate: 0, totalRevenue: 0, availableNights: 0, bookedNights: 0 });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentDate, propertyId]);
  
  useEffect(() => { loadData(); }, [loadData]);
  
  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };
  
  const handleDayPress = (date) => {
    setSelectedDate(date);
    setModalVisible(true);
  };
  
  const handleBlockDate = (date) => {
    setCalendarData(prev => ({
      ...prev,
      [date.toDateString()]: { ...prev[date.toDateString()], isAvailable: false, notes: 'Blocked' }
    }));
  };
  
  const handleUnblockDate = (date) => {
    setCalendarData(prev => ({
      ...prev,
      [date.toDateString()]: { ...prev[date.toDateString()], isAvailable: true, notes: null }
    }));
  };
  
  const handleSetPrice = (date, price) => {
    setCalendarData(prev => ({
      ...prev,
      [date.toDateString()]: { ...prev[date.toDateString()], price }
    }));
  };
  
  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  
  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];
    const today = new Date();
    
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.calendarDayEmpty} />);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayData = calendarData[date.toDateString()];
      const isToday = date.toDateString() === today.toDateString();
      const isSelected = selectedDate?.toDateString() === date.toDateString();
      
      days.push(
        <CalendarDay key={day} date={date} data={dayData} isToday={isToday} isSelected={isSelected} onPress={handleDayPress} />
      );
    }
    
    return days;
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading calendar...</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} tintColor={COLORS.accent} />}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Calendar</Text>
            <Text style={styles.headerSubtitle}>Manage availability and pricing</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton}><Download color={COLORS.silver} size={20} /></TouchableOpacity>
            <TouchableOpacity style={styles.iconButton}><Settings color={COLORS.silver} size={20} /></TouchableOpacity>
          </View>
        </View>
        
        {stats && (
          <View style={styles.statsGrid}>
            <StatCard label="Occupancy" value={`${stats.occupancyRate}%`} icon={TrendingUp} color={COLORS.accent} />
            <StatCard label="Revenue" value={`$${stats.totalRevenue}`} icon={DollarSign} color={COLORS.success} />
            <StatCard label="Available" value={stats.availableNights} icon={Unlock} color={COLORS.info} />
            <StatCard label="Booked" value={stats.bookedNights} icon={CheckCircle} color={COLORS.purple} />
          </View>
        )}
        
        <View style={styles.calendarCard}>
          <View style={styles.calendarHeader}>
            <TouchableOpacity style={styles.navButton} onPress={() => navigateMonth(-1)}><ChevronLeft color={COLORS.cream} size={24} /></TouchableOpacity>
            <Text style={styles.calendarTitle}>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</Text>
            <TouchableOpacity style={styles.navButton} onPress={() => navigateMonth(1)}><ChevronRight color={COLORS.cream} size={24} /></TouchableOpacity>
          </View>
          
          <View style={styles.dayHeaders}>
            {dayNames.map(day => (<View key={day} style={styles.dayHeader}><Text style={styles.dayHeaderText}>{day}</Text></View>))}
          </View>
          
          <View style={styles.calendarGrid}>{renderCalendarDays()}</View>
          
          <View style={styles.legend}>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: `${COLORS.success}60` }]} /><Text style={styles.legendText}>Available</Text></View>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: `${COLORS.error}60` }]} /><Text style={styles.legendText}>Booked</Text></View>
            <View style={styles.legendItem}><View style={[styles.legendDot, { backgroundColor: `${COLORS.warning}60` }]} /><Text style={styles.legendText}>Blocked</Text></View>
          </View>
        </View>
        
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.smartPricingButton}>
            <DollarSign color={COLORS.cream} size={18} />
            <Text style={styles.smartPricingButtonText}>Smart Pricing</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.bulkEditButton}>
            <Settings color={COLORS.silver} size={18} />
            <Text style={styles.bulkEditButtonText}>Bulk Edit</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.bottomSpacing} />
      </ScrollView>
      
      <DayDetailModal visible={modalVisible} date={selectedDate} data={selectedDate ? calendarData[selectedDate.toDateString()] : null} onClose={() => setModalVisible(false)} onBlock={handleBlockDate} onUnblock={handleUnblockDate} onSetPrice={handleSetPrice} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollView: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  loadingText: { marginTop: spacing[3], color: COLORS.silver, fontSize: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: spacing[6], paddingTop: spacing[8], paddingBottom: spacing[4] },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.cream, letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 14, color: COLORS.silver, opacity: 0.6, marginTop: spacing[1] },
  headerActions: { flexDirection: 'row', gap: spacing[2] },
  iconButton: { width: 40, height: 40, borderRadius: borderRadius.lg, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing[4], gap: spacing[3], marginBottom: spacing[6] },
  statCard: { width: (width - spacing[4] * 2 - spacing[3]) / 2, backgroundColor: COLORS.glass, borderRadius: borderRadius.xl, padding: spacing[4], flexDirection: 'row', alignItems: 'center', gap: spacing[3], borderLeftWidth: 3 },
  statIconBox: { width: 36, height: 36, borderRadius: borderRadius.md, justifyContent: 'center', alignItems: 'center' },
  statContent: { flex: 1 },
  statLabel: { fontSize: 10, color: COLORS.silver, opacity: 0.6, textTransform: 'uppercase', letterSpacing: 1, fontWeight: '600' },
  statValue: { fontSize: 18, fontWeight: 'bold', color: COLORS.cream, marginTop: 2 },
  calendarCard: { marginHorizontal: spacing[4], backgroundColor: COLORS.glass, borderRadius: borderRadius['2xl'], padding: spacing[4], borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  calendarHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing[4] },
  navButton: { width: 40, height: 40, borderRadius: borderRadius.lg, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  calendarTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.cream },
  dayHeaders: { flexDirection: 'row', marginBottom: spacing[2] },
  dayHeader: { flex: 1, alignItems: 'center', paddingVertical: spacing[2] },
  dayHeaderText: { fontSize: 12, fontWeight: '600', color: COLORS.silver, opacity: 0.6 },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calendarDay: { width: (width - spacing[4] * 2 - spacing[4] * 2) / 7, height: 60, alignItems: 'center', justifyContent: 'center', borderRadius: borderRadius.md, borderWidth: 1 },
  calendarDayEmpty: { width: (width - spacing[4] * 2 - spacing[4] * 2) / 7, height: 60 },
  calendarDayText: { fontSize: 14, fontWeight: '500' },
  calendarDayPrice: { fontSize: 10, marginTop: 2, color: COLORS.silver },
  indicatorDot: { width: 4, height: 4, borderRadius: 2, marginTop: 2 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: spacing[4], marginTop: spacing[4], paddingTop: spacing[4], borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: spacing[1] },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendText: { fontSize: 11, color: COLORS.silver, opacity: 0.6 },
  quickActions: { flexDirection: 'row', paddingHorizontal: spacing[6], gap: spacing[3], marginTop: spacing[6] },
  smartPricingButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.accent, paddingVertical: spacing[4], borderRadius: borderRadius.xl, gap: spacing[2] },
  smartPricingButtonText: { color: COLORS.cream, fontSize: 14, fontWeight: '600' },
  bulkEditButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', paddingVertical: spacing[4], borderRadius: borderRadius.xl, gap: spacing[2] },
  bulkEditButtonText: { color: COLORS.silver, fontSize: 14, fontWeight: '600' },
  bottomSpacing: { height: spacing[16] },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.dark, borderTopLeftRadius: borderRadius['2xl'], borderTopRightRadius: borderRadius['2xl'], padding: spacing[6], paddingBottom: spacing[8] },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing[6] },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.cream, flex: 1, paddingRight: spacing[4] },
  statusSection: { marginBottom: spacing[6] },
  statusBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: borderRadius.lg, gap: spacing[2] },
  statusText: { fontSize: 13, fontWeight: '600' },
  bookingInfo: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: COLORS.glass, padding: spacing[4], borderRadius: borderRadius.xl, marginBottom: spacing[4], gap: spacing[3] },
  bookingInfoContent: { flex: 1 },
  bookingLabel: { fontSize: 11, color: COLORS.silver, opacity: 0.6, textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing[1] },
  bookingValue: { fontSize: 15, color: COLORS.cream },
  priceSection: { marginBottom: spacing[6] },
  priceLabel: { fontSize: 12, color: COLORS.silver, opacity: 0.6, marginBottom: spacing[2] },
  priceInput: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', borderRadius: borderRadius.xl, paddingHorizontal: spacing[4], marginBottom: spacing[3] },
  currencySymbol: { fontSize: 18, fontWeight: 'bold', color: COLORS.silver, marginRight: spacing[2] },
  priceTextInput: { flex: 1, fontSize: 24, fontWeight: 'bold', color: COLORS.cream, paddingVertical: spacing[4] },
  setPriceButton: { backgroundColor: COLORS.accent, paddingVertical: spacing[3], borderRadius: borderRadius.xl, alignItems: 'center' },
  setPriceButtonText: { color: COLORS.cream, fontSize: 14, fontWeight: '600' },
  modalActions: { gap: spacing[3] },
  blockButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: `${COLORS.warning}20`, borderWidth: 1, borderColor: `${COLORS.warning}40`, paddingVertical: spacing[4], borderRadius: borderRadius.xl, gap: spacing[2] },
  blockButtonText: { color: COLORS.warning, fontSize: 14, fontWeight: '600' },
  unblockButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: `${COLORS.success}20`, borderWidth: 1, borderColor: `${COLORS.success}40`, paddingVertical: spacing[4], borderRadius: borderRadius.xl, gap: spacing[2] },
  unblockButtonText: { color: COLORS.success, fontSize: 14, fontWeight: '600' },
});
