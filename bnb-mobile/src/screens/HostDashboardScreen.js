/**
 * HostDashboardScreen - Complete Host Management Dashboard
 * Matches frontend design with full feature parity
 */

import React, { useState, useEffect, useCallback } from 'react';import { Colors } from '../constants/colors';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {
  Home, Plus, Calendar, DollarSign, Star, TrendingUp, Users,
  Eye, EyeOff, Edit3, Trash2, MoreVertical, ExternalLink,
  CheckCircle, XCircle, AlertTriangle, BarChart3, BookOpen,
  ChevronRight, Clock, MapPin, RefreshCw, Settings
} from 'lucide-react-native';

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
  primary: Colors.brand,
  success: Colors.success,
  error: Colors.error,
  warning: Colors.warning,
  info: Colors.info,
};

const spacing = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 };
const borderRadius = { sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32, '3xl': 48 };

// =============================================================================
// COMPONENTS
// =============================================================================

function StatCard({ label, value, sub, icon: Icon, color = COLORS.accent }) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIconBox, { backgroundColor: `${color}20` }]}>
        <Icon color={color} size={20} />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
        {sub && <Text style={styles.statSub}>{sub}</Text>}
      </View>
    </View>
  );
}

function QuickAction({ icon: Icon, label, onPress, color = COLORS.accent }) {
  return (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <View style={[styles.quickActionIcon, { backgroundColor: `${color}15` }]}>
        <Icon color={color} size={22} />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
      <ChevronRight color={COLORS.silver} size={18} opacity={0.4} />
    </TouchableOpacity>
  );
}

function PropertyCard({ property, onEdit, onView, onTogglePublish, onDelete, onCalendar, onPricing }) {
  const [showMenu, setShowMenu] = useState(false);
  
  const statusColor = property.is_published ? COLORS.success : COLORS.warning;
  const statusText = property.is_published ? 'Published' : 'Draft';
  
  return (
    <View style={styles.propertyCard}>
      <View style={styles.propertyImageContainer}>
        {property.images?.[0]?.image_url ? (
          <Image 
            source={{ uri: property.images[0].image_url }} 
            style={styles.propertyImage}
            alt={property.title || 'Property image'}
          />
        ) : (
          <View style={styles.propertyImagePlaceholder}>
            <Home color={COLORS.silver} size={32} opacity={0.3} />
          </View>
        )}
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}90` }]}>
          <Text style={styles.statusText}>{statusText}</Text>
        </View>
      </View>
      
      <View style={styles.propertyContent}>
        <View style={styles.propertyHeader}>
          <View style={styles.propertyInfo}>
            <Text style={styles.propertyName} numberOfLines={1}>{property.name || 'Untitled Listing'}</Text>
            {(property.address || property.city) && (
              <View style={styles.propertyLocation}>
                <MapPin color={COLORS.silver} size={12} opacity={0.5} />
                <Text style={styles.propertyLocationText} numberOfLines={1}>
                  {property.address || property.city}
                </Text>
              </View>
            )}
          </View>
          <TouchableOpacity 
            style={styles.menuButton} 
            onPress={() => setShowMenu(!showMenu)}
          >
            <MoreVertical color={COLORS.silver} size={20} />
          </TouchableOpacity>
        </View>
        
        <View style={styles.propertyStats}>
          <Text style={styles.propertyPrice}>
            {property.currency || 'USD'} {property.price_per_night?.toLocaleString()} / night
          </Text>
          {property.avg_rating > 0 && (
            <View style={styles.ratingContainer}>
              <Star color={COLORS.accent} size={12} fill={COLORS.accent} />
              <Text style={styles.ratingText}>{Number(property.avg_rating).toFixed(1)}</Text>
            </View>
          )}
          {property.total_bookings !== undefined && (
            <Text style={styles.bookingCount}>{property.total_bookings} bookings</Text>
          )}
        </View>
        
        <View style={styles.propertyActions}>
          {!property.is_published ? (
            <TouchableOpacity 
              style={styles.editButton}
              onPress={() => onEdit(property)}
            >
              <Edit3 color={COLORS.accent} size={14} />
              <Text style={styles.editButtonText}>Continue Editing</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity 
              style={styles.viewButton}
              onPress={() => onView(property)}
            >
              <ExternalLink color={COLORS.silver} size={14} />
              <Text style={styles.viewButtonText}>View</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={styles.calendarButton}
            onPress={() => onCalendar(property)}
          >
            <Calendar color={COLORS.silver} size={16} />
          </TouchableOpacity>
        </View>
        
        {/* Dropdown Menu */}
        {showMenu && (
          <View style={styles.dropdownMenu}>
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => { setShowMenu(false); onEdit(property); }}
            >
              <Edit3 color={COLORS.silver} size={16} />
              <Text style={styles.menuItemText}>Edit Listing</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.menuItem}
              onPress={() => { setShowMenu(false); onTogglePublish(property); }}
            >
              {property.is_published ? (
                <>
                  <EyeOff color={COLORS.silver} size={16} />
                  <Text style={styles.menuItemText}>Unpublish</Text>
                </>
              ) : (
                <>
                  <Eye color={COLORS.silver} size={16} />
                  <Text style={styles.menuItemText}>Publish</Text>
                </>
              )}
            </TouchableOpacity>
            
            {property.is_published && (
              <>
                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={() => { setShowMenu(false); onCalendar(property); }}
                >
                  <Calendar color={COLORS.silver} size={16} />
                  <Text style={styles.menuItemText}>Manage Calendar</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.menuItem}
                  onPress={() => { setShowMenu(false); onPricing(property); }}
                >
                  <DollarSign color={COLORS.silver} size={16} />
                  <Text style={styles.menuItemText}>Edit Pricing</Text>
                </TouchableOpacity>
              </>
            )}
            
            <View style={styles.menuDivider} />
            
            <TouchableOpacity 
              style={[styles.menuItem, styles.deleteMenuItem]}
              onPress={() => { setShowMenu(false); onDelete(property); }}
            >
              <Trash2 color={COLORS.error} size={16} />
              <Text style={[styles.menuItemText, { color: COLORS.error }]}>Remove Listing</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

function ConfirmModal({ visible, title, message, danger, onConfirm, onCancel, loading }) {
  if (!visible) return null;
  
  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContent}>
        <View style={styles.modalHeader}>
          {danger ? (
            <AlertTriangle color={COLORS.error} size={24} />
          ) : (
            <CheckCircle color={COLORS.accent} size={24} />
          )}
          <Text style={styles.modalTitle}>{title}</Text>
        </View>
        <Text style={styles.modalMessage}>{message}</Text>
        <View style={styles.modalActions}>
          <TouchableOpacity style={styles.modalCancelButton} onPress={onCancel}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.modalConfirmButton, danger && styles.modalDangerButton]}
            onPress={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.cream} size="small" />
            ) : (
              <Text style={styles.modalConfirmText}>
                {danger ? 'Confirm Delete' : 'Confirm'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function Toast({ message, type = 'success' }) {
  if (!message) return null;
  
  const bgColor = type === 'success' ? COLORS.success : COLORS.error;
  
  return (
    <View style={[styles.toast, { backgroundColor: bgColor }]}>
      {type === 'success' ? (
        <CheckCircle color={COLORS.cream} size={16} />
      ) : (
        <XCircle color={COLORS.cream} size={16} />
      )}
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function HostDashboardScreen({ navigation }) {
  const [properties, setProperties] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState({
    visible: false,
    type: 'delete',
    property: null
  });
  const [actionLoading, setActionLoading] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    try {
      let hostAPI = null;
      try {
        hostAPI = require('../services/api').hostAPI;
      } catch (e) {
        console.log('Host API not available');
      }

      if (hostAPI) {
        const [statsRes, propertiesRes] = await Promise.all([
          hostAPI.getDashboardStats().catch(() => null),
          hostAPI.getProperties().catch(() => null)
        ]);

        if (statsRes?.data) {
          setStats({
            totalRevenue: statsRes.data.totalRevenue || statsRes.data.total_revenue || 0,
            totalBookings: statsRes.data.totalBookings || statsRes.data.total_bookings || 0,
            activeListings: statsRes.data.activeListings || statsRes.data.total_properties || 0,
            averageRating: statsRes.data.averageRating || 0,
            occupancyRate: statsRes.data.occupancyRate || 0,
            upcomingCheckins: statsRes.data.upcomingCheckins || 0,
          });
        }

        if (propertiesRes?.data) {
          setProperties(Array.isArray(propertiesRes.data) ? propertiesRes.data : []);
        }

        setError(null);
      } else {
        setStats({
          totalRevenue: 0,
          totalBookings: 0,
          activeListings: 0,
          averageRating: 0,
          occupancyRate: 0,
          upcomingCheckins: 0,
        });
        setProperties([]);
        setError('Host API is unavailable');
      }
    } catch (err) {
      setError('Failed to load dashboard data');
      if (__DEV__) {
        console.warn('Host dashboard unavailable:', err?.message || err);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleEditProperty = (property) => {
    navigation?.navigate('AddRoom', { editId: property.id });
  };

  const handleViewProperty = (property) => {
    navigation?.navigate('RoomDetails', { id: property.id });
  };

  const handleCalendar = (property) => {
    navigation?.navigate('Calendar', { propertyId: property.id });
  };

  const handlePricing = (property) => {
    navigation?.navigate('Pricing', { propertyId: property.id });
  };

  const handleTogglePublish = async (property) => {
    setActionLoading(property.id);
    try {
      let hostAPI = null;
      try {
        hostAPI = require('../services/api').hostAPI;
      } catch (e) {}

      if (hostAPI) {
        if (property.is_published) {
          await hostAPI.unpublishProperty(property.id);
        } else {
          await hostAPI.publishProperty(property.id);
        }
      }
      
      setProperties(prev => prev.map(p =>
        p.id === property.id ? { ...p, is_published: !p.is_published } : p
      ));
      
      showToast(property.is_published ? 'Listing unpublished' : 'Listing published! 🎉');
      loadData();
    } catch (err) {
      showToast('Failed to update listing status', 'error');
    } finally {
      setActionLoading(null);
      setConfirmModal({ visible: false, type: 'delete', property: null });
    }
  };

  const handleDeleteProperty = async (property) => {
    setActionLoading(property.id);
    try {
      let hostAPI = null;
      try {
        hostAPI = require('../services/api').hostAPI;
      } catch (e) {}

      if (hostAPI) {
        await hostAPI.deleteProperty(property.id);
      }
      
      setProperties(prev => prev.filter(p => p.id !== property.id));
      showToast('Listing removed successfully');
      loadData();
    } catch (err) {
      showToast('Failed to remove listing', 'error');
    } finally {
      setActionLoading(null);
      setConfirmModal({ visible: false, type: 'delete', property: null });
    }
  };

  const handleConfirmAction = () => {
    if (!confirmModal.property) return;
    
    if (confirmModal.type === 'delete') {
      handleDeleteProperty(confirmModal.property);
    } else {
      handleTogglePublish(confirmModal.property);
    }
  };

  // Filter properties
  const filteredProperties = properties.filter(p => {
    if (activeTab === 'published') return p.is_published;
    if (activeTab === 'draft') return !p.is_published;
    return true;
  });

  const publishedCount = properties.filter(p => p.is_published).length;
  const draftCount = properties.filter(p => !p.is_published).length;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} />}
      
      {/* Confirm Modal */}
      <ConfirmModal
        visible={confirmModal.visible}
        danger={confirmModal.type === 'delete'}
        title={
          confirmModal.type === 'delete' ? 'Remove this listing?' :
          confirmModal.type === 'unpublish' ? 'Unpublish this listing?' : 'Publish this listing?'
        }
        message={
          confirmModal.type === 'delete'
            ? 'This is permanent — you\'ll no longer be able to find or edit this listing.'
            : confirmModal.type === 'unpublish'
            ? 'Your listing will be hidden from guests and no new bookings can be made.'
            : 'Your listing will become visible to guests and open for bookings.'
        }
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmModal({ visible: false, type: 'delete', property: null })}
        loading={actionLoading === confirmModal.property?.id}
      />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={COLORS.accent} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Host Dashboard</Text>
            <Text style={styles.headerSubtitle}>Manage your properties and bookings</Text>
          </View>
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => navigation?.navigate('AddRoom')}
          >
            <Plus color={COLORS.cream} size={20} />
            <Text style={styles.addButtonText}>New Listing</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Grid */}
        {stats && (
          <View style={styles.statsGrid}>
            <StatCard
              label="Listings"
              value={stats.activeListings}
              sub={`${publishedCount} published`}
              icon={Home}
              color={COLORS.accent}
            />
            <StatCard
              label="Bookings"
              value={stats.totalBookings}
              sub={`${stats.upcomingCheckins} upcoming`}
              icon={BookOpen}
              color={COLORS.info}
            />
            <StatCard
              label="Revenue"
              value={`$${(stats.totalRevenue / 100).toFixed(0)}`}
              sub="Total earnings"
              icon={DollarSign}
              color={COLORS.success}
            />
            <StatCard
              label="Rating"
              value={stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '—'}
              sub={`${stats.occupancyRate}% occupancy`}
              icon={Star}
              color={COLORS.warning}
            />
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <QuickAction
              icon={Calendar}
              label="Calendar"
              onPress={() => navigation?.navigate('Calendar')}
              color={COLORS.info}
            />
            <QuickAction
              icon={DollarSign}
              label="Pricing"
              onPress={() => navigation?.navigate('Pricing')}
              color={COLORS.success}
            />
            <QuickAction
              icon={BarChart3}
              label="Earnings"
              onPress={() => navigation?.navigate('Earnings')}
              color={COLORS.accent}
            />
            <QuickAction
              icon={Users}
              label="Bookings"
              onPress={() => navigation?.navigate('BookingManagement')}
              color={COLORS.warning}
            />
          </View>
        </View>

        {/* Properties Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Listings</Text>
            <Text style={styles.sectionSubtitle}>{publishedCount} published · {draftCount} in progress</Text>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            {[
              { key: 'all', label: `All (${properties.length})` },
              { key: 'published', label: `Published (${publishedCount})` },
              { key: 'draft', label: `Draft (${draftCount})` },
            ].map(tab => (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tab, activeTab === tab.key && styles.activeTab]}
                onPress={() => setActiveTab(tab.key)}
              >
                <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Error */}
          {error && (
            <View style={styles.errorBox}>
              <AlertTriangle color={COLORS.error} size={16} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity onPress={loadData}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Empty State */}
          {properties.length === 0 ? (
            <View style={styles.emptyState}>
              <Home color={COLORS.silver} size={48} opacity={0.3} />
              <Text style={styles.emptyTitle}>No listings yet</Text>
              <Text style={styles.emptySubtitle}>Create your first listing to start receiving bookings.</Text>
              <TouchableOpacity 
                style={styles.emptyButton}
                onPress={() => navigation?.navigate('AddRoom')}
              >
                <Text style={styles.emptyButtonText}>Create First Listing</Text>
              </TouchableOpacity>
            </View>
          ) : filteredProperties.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptySubtitle}>No listings in this category.</Text>
            </View>
          ) : (
            <View style={styles.propertiesList}>
              {filteredProperties.map(property => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onEdit={handleEditProperty}
                  onView={handleViewProperty}
                  onTogglePublish={(p) => setConfirmModal({
                    visible: true,
                    type: p.is_published ? 'unpublish' : 'publish',
                    property: p
                  })}
                  onDelete={(p) => setConfirmModal({
                    visible: true,
                    type: 'delete',
                    property: p
                  })}
                  onCalendar={handleCalendar}
                  onPricing={handlePricing}
                />
              ))}
            </View>
          )}
        </View>

        {/* Bottom Spacing */}
        <View style={styles.bottomSpacing} />
      </ScrollView>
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
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.dark,
  },
  loadingText: {
    marginTop: spacing[3],
    color: COLORS.silver,
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing[6],
    paddingTop: spacing[8],
    paddingBottom: spacing[4],
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.cream,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.silver,
    opacity: 0.6,
    marginTop: spacing[1],
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.xl,
    gap: spacing[2],
  },
  addButtonText: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing[4],
    gap: spacing[3],
    marginBottom: spacing[6],
  },
  statCard: {
    width: (width - spacing[4] * 2 - spacing[3]) / 2,
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius.xl,
    padding: spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    borderLeftWidth: 3,
  },
  statIconBox: {
    width: 40,
    height: 40,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.silver,
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontWeight: '600',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.cream,
    marginTop: 2,
  },
  statSub: {
    fontSize: 11,
    color: COLORS.silver,
    opacity: 0.5,
    marginTop: 2,
  },
  section: {
    paddingHorizontal: spacing[6],
    marginBottom: spacing[6],
  },
  sectionHeader: {
    marginBottom: spacing[3],
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.cream,
    marginBottom: spacing[1],
  },
  sectionSubtitle: {
    fontSize: 12,
    color: COLORS.silver,
    opacity: 0.5,
  },
  quickActions: {
    gap: spacing[2],
  },
  quickAction: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    padding: spacing[4],
    borderRadius: borderRadius.xl,
    gap: spacing[3],
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.cream,
  },
  tabs: {
    flexDirection: 'row',
    gap: spacing[2],
    marginBottom: spacing[4],
  },
  tab: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  activeTab: {
    backgroundColor: COLORS.accent,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.silver,
    opacity: 0.6,
  },
  activeTabText: {
    color: COLORS.cream,
    opacity: 1,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${COLORS.error}10`,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.error,
    padding: spacing[4],
    borderRadius: borderRadius.lg,
    marginBottom: spacing[4],
    gap: spacing[3],
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.error,
  },
  retryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.error,
    textDecorationLine: 'underline',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing[10],
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius['2xl'],
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.cream,
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.silver,
    opacity: 0.5,
    textAlign: 'center',
    marginBottom: spacing[6],
  },
  emptyButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: spacing[5],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.xl,
  },
  emptyButtonText: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '600',
  },
  propertiesList: {
    gap: spacing[4],
  },
  propertyCard: {
    backgroundColor: COLORS.glass,
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  propertyImageContainer: {
    height: 140,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  propertyImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  propertyImagePlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusBadge: {
    position: 'absolute',
    top: spacing[3],
    left: spacing[3],
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[1],
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: COLORS.cream,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  propertyContent: {
    padding: spacing[4],
  },
  propertyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing[2],
  },
  propertyInfo: {
    flex: 1,
    marginRight: spacing[2],
  },
  propertyName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.cream,
    marginBottom: spacing[1],
  },
  propertyLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  propertyLocationText: {
    fontSize: 12,
    color: COLORS.silver,
    opacity: 0.5,
  },
  menuButton: {
    padding: spacing[2],
  },
  propertyStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    marginBottom: spacing[3],
  },
  propertyPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.accent,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  ratingText: {
    fontSize: 12,
    color: COLORS.silver,
    opacity: 0.6,
  },
  bookingCount: {
    fontSize: 12,
    color: COLORS.silver,
    opacity: 0.4,
  },
  propertyActions: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: `${COLORS.accent}15`,
    borderWidth: 1,
    borderColor: `${COLORS.accent}30`,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.accent,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingVertical: spacing[3],
    borderRadius: borderRadius.lg,
    gap: spacing[2],
  },
  viewButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.silver,
  },
  calendarButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: borderRadius.lg,
  },
  dropdownMenu: {
    position: 'absolute',
    right: spacing[4],
    top: spacing[12],
    backgroundColor: COLORS.dark,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: borderRadius.xl,
    paddingVertical: spacing[2],
    minWidth: 180,
    zIndex: 100,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
  },
  menuItemText: {
    fontSize: 13,
    color: COLORS.silver,
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginVertical: spacing[2],
  },
  deleteMenuItem: {
    // Additional styles for delete item
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: COLORS.dark,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: borderRadius['2xl'],
    padding: spacing[6],
    width: width - spacing[8],
    maxWidth: 340,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    marginBottom: spacing[3],
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.cream,
  },
  modalMessage: {
    fontSize: 14,
    color: COLORS.silver,
    opacity: 0.7,
    lineHeight: 20,
    marginBottom: spacing[6],
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.silver,
  },
  modalConfirmButton: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: borderRadius.xl,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
  },
  modalDangerButton: {
    backgroundColor: COLORS.error,
  },
  modalConfirmText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.cream,
  },
  toast: {
    position: 'absolute',
    top: spacing[6],
    right: spacing[6],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: borderRadius.xl,
    zIndex: 1000,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.cream,
  },
  bottomSpacing: {
    height: spacing[16],
  },
});
