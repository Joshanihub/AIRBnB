/**
 * ExploreScreen - Search and browse properties
 * Refactored for stability and proper rendering
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  FlatList,
  Platform,
  Animated,
  Alert,
  ScrollView,
  Modal,
  Image,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';import { Colors } from '../constants/colors';

import { 
  Search, 
  Map as MapIcon, 
  List, 
  SlidersHorizontal, 
  MapPin, 
  X, 
  Calendar, 
  Users, 
  DollarSign,
  Star,
  Heart,
  Filter,
  ChevronDown,
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// =============================================================================
// THEME CONSTANTS (Self-contained)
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
  white: Colors.white,
};

const spacing = { 
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 16: 64, 25: 100 
};

const borderRadius = { 
  sm: 4, md: 8, lg: 16, xl: 24, '2xl': 32, full: 9999 
};

const typography = {
  fontSize: { 
    xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30 
  },
  fontWeight: { 
    normal: '400', medium: '500', semibold: '600', bold: '700', black: '900' 
  },
};

// =============================================================================
// SAFE IMPORTS
// =============================================================================
let Button = null;
let Input = null;
let Card = null;
let RoomCard = null;
let RoomMapView = null;
let Location = null;
let roomsAPI = null;

try {
  Button = require('../components/ui/Button').default;
  Input = require('../components/ui/Input').default;
  Card = require('../components/ui/Card').default;
} catch (e) {
  console.log('UI components not available');
}

try {
  RoomCard = require('../components/rooms/RoomCard').RoomCard;
} catch (e) {
  console.log('RoomCard not available');
}

try {
  RoomMapView = require('../components/rooms/RoomMapView').default;
} catch (e) {
  console.log('RoomMapView not available');
}

try {
  Location = require('expo-location');
} catch (e) {
  console.log('expo-location not available');
}

try {
  roomsAPI = require('../services/api').roomsAPI;
} catch (e) {
  console.log('roomsAPI not available');
}

// =============================================================================
// FALLBACK COMPONENTS
// =============================================================================
function FallbackInput({ 
  value, 
  onChangeText, 
  placeholder, 
  leftIcon, 
  rightIcon, 
  keyboardType,
  style 
}) {
  return (
    <View style={[styles.fallbackInputContainer, style]}>
      {leftIcon && <View style={styles.fallbackInputLeftIcon}>{leftIcon}</View>}
      <TextInput
        style={[styles.fallbackInput, leftIcon && { paddingLeft: 40 }]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.silver}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
      />
      {rightIcon && <View style={styles.fallbackInputRightIcon}>{rightIcon}</View>}
    </View>
  );
}

function FallbackButton({ title, onPress, variant, style, children }) {
  return (
    <TouchableOpacity
      style={[
        styles.fallbackButton,
        variant === 'primary' && styles.fallbackButtonPrimary,
        variant === 'outline' && styles.fallbackButtonOutline,
        variant === 'ghost' && styles.fallbackButtonGhost,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {children || <Text style={styles.fallbackButtonText}>{title}</Text>}
    </TouchableOpacity>
  );
}

function FallbackCard({ children, style }) {
  return (
    <View style={[styles.fallbackCard, style]}>
      {children}
    </View>
  );
}

function FallbackRoomCard({ room, onPress }) {
  return (
    <TouchableOpacity 
      style={styles.fallbackRoomCard} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <Image 
        source={
          room.images?.[0]?.url || room.image || room.image_url
            ? { uri: room.images?.[0]?.url || room.image || room.image_url }
            : require('../../assets/icon.png')
        }
        style={styles.fallbackRoomImage}
        alt={room.name || room.title || 'Property'}
      />
      <View style={styles.fallbackRoomContent}>
        <Text style={styles.fallbackRoomTitle} numberOfLines={1}>
          {room.name || room.title || 'Property'}
        </Text>
        <Text style={styles.fallbackRoomLocation} numberOfLines={1}>
          {room.location || room.address || 'Location'}
        </Text>
        <View style={styles.fallbackRoomMeta}>
          <View style={styles.fallbackRoomRating}>
            <Star size={12} color={COLORS.accent} fill={COLORS.accent} />
            <Text style={styles.fallbackRoomRatingText}>
              {room.rating != null && !isNaN(Number(room.rating)) ? Number(room.rating).toFixed(1) : '0.0'}
            </Text>
          </View>
          <Text style={styles.fallbackRoomPrice}>
            ${room.price_per_night || room.price || '0'}/night
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export default function ExploreScreen() {
  const navigation = useNavigation();
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [showFilters, setShowFilters] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [coords, setCoords] = useState(null);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [filters, setFilters] = useState({
    search: '',
    startDate: '',
    endDate: '',
    minPrice: '',
    maxPrice: '',
    guests: '',
  });

  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Component references
  const InputComponent = Input || FallbackInput;
  const ButtonComponent = Button || FallbackButton;
  const CardComponent = Card || FallbackCard;
  const RoomCardComponent = RoomCard || FallbackRoomCard;

  // Fetch rooms
  const fetchRooms = useCallback(async (currentCoords) => {
    setLoading(true);
    try {
      if (roomsAPI) {
        const params = {};
        
        if (filters.search) params.search = filters.search;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;
        if (filters.guests) params.guests = filters.guests;
        if (filters.startDate) params.startDate = filters.startDate;
        if (filters.endDate) params.endDate = filters.endDate;

        if (selectedAmenities.length > 0) {
          params.amenities = selectedAmenities.join(',');
        }

        if (currentCoords) {
          params.lat = currentCoords.latitude;
          params.lng = currentCoords.longitude;
        }

        const response = await roomsAPI.getAll(params);
        setRooms(Array.isArray(response.data) ? response.data : 
                 Array.isArray(response.data?.rooms) ? response.data.rooms : []);
      } else {
        // No API client available
        setRooms([]);
      }
    } catch (err) {
      if (__DEV__) {
        console.warn('Rooms unavailable:', err?.message || err);
      }
      setRooms([]);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchRooms();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced search
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchRooms(coords);
    }, 500);
    return () => clearTimeout(handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search]);

  const toggleViewMode = () => {
    Animated.timing(fadeAnim, { 
      toValue: 0, 
      duration: 150, 
      useNativeDriver: Platform.OS !== 'web' 
    }).start(() => {
      setViewMode(prev => prev === 'list' ? 'map' : 'list');
      Animated.timing(fadeAnim, { 
        toValue: 1, 
        duration: 250, 
        useNativeDriver: Platform.OS !== 'web' 
      }).start();
    });
  };

  const requestLocation = async () => {
    if (!Location) {
      Alert.alert("Location", "Location services not available.");
      return;
    }
    
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "Location access is needed to find nearby stays.");
        return;
      }
      const location = await Location.getCurrentPositionAsync({});
      setCoords(location.coords);
      fetchRooms(location.coords);
    } catch (error) {
      console.log('Location error:', error);
    }
  };

  const toggleAmenity = (amenityId) => {
    setSelectedAmenities(prev =>
      prev.includes(amenityId) ? prev.filter(id => id !== amenityId) : [...prev, amenityId]
    );
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      startDate: '',
      endDate: '',
      minPrice: '',
      maxPrice: '',
      guests: '',
    });
    setSelectedAmenities([]);
  };

  // Search Header
  const renderSearchHeader = () => (
    <View style={styles.header}>
      <View style={styles.searchContainer}>
        <InputComponent
          value={filters.search}
          onChangeText={(text) => handleFilterChange('search', text)}
          placeholder="Search destinations..."
          leftIcon={<Search color={COLORS.silver} size={18} />}
          rightIcon={
            <TouchableOpacity 
              style={[styles.filterBtn, showFilters && styles.filterBtnActive]} 
              onPress={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal color={showFilters ? COLORS.cream : COLORS.silver} size={18} />
            </TouchableOpacity>
          }
          style={styles.searchInput}
        />
      </View>
      
      <View style={styles.viewToggleContainer}>
        <TouchableOpacity 
          style={styles.viewToggleBtn}
          onPress={toggleViewMode}
        >
          {viewMode === 'list' ? (
            <MapIcon color={COLORS.accent} size={20} />
          ) : (
            <List color={COLORS.accent} size={20} />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.locationBtn}
          onPress={requestLocation}
        >
          <MapPin color={COLORS.accent} size={20} />
        </TouchableOpacity>
      </View>
    </View>
  );

  // Filter Modal
  const renderFilterModal = () => (
    <Modal
      visible={showFilters}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowFilters(false)}
    >
      <View style={styles.filterModal}>
        <View style={styles.filterHeader}>
          <Text style={styles.filterTitle}>Filters</Text>
          <TouchableOpacity onPress={() => setShowFilters(false)}>
            <X color={COLORS.cream} size={24} />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.filterContent} showsVerticalScrollIndicator={false}>
          <CardComponent style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Price Range</Text>
            <View style={styles.priceRangeContainer}>
              <InputComponent
                value={filters.minPrice}
                onChangeText={(text) => handleFilterChange('minPrice', text)}
                placeholder="Min"
                leftIcon={<DollarSign color={COLORS.silver} size={16} />}
                keyboardType="numeric"
                style={styles.priceInput}
              />
              <Text style={styles.priceSeparator}>-</Text>
              <InputComponent
                value={filters.maxPrice}
                onChangeText={(text) => handleFilterChange('maxPrice', text)}
                placeholder="Max"
                leftIcon={<DollarSign color={COLORS.silver} size={16} />}
                keyboardType="numeric"
                style={styles.priceInput}
              />
            </View>
          </CardComponent>

          <CardComponent style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Guests</Text>
            <InputComponent
              value={filters.guests}
              onChangeText={(text) => handleFilterChange('guests', text)}
              placeholder="Number of guests"
              leftIcon={<Users color={COLORS.silver} size={16} />}
              keyboardType="numeric"
            />
          </CardComponent>

          <CardComponent style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Dates</Text>
            <InputComponent
              value={filters.startDate}
              onChangeText={(text) => handleFilterChange('startDate', text)}
              placeholder="Check-in date"
              leftIcon={<Calendar color={COLORS.silver} size={16} />}
              style={styles.dateInput}
            />
            <InputComponent
              value={filters.endDate}
              onChangeText={(text) => handleFilterChange('endDate', text)}
              placeholder="Check-out date"
              leftIcon={<Calendar color={COLORS.silver} size={16} />}
            />
          </CardComponent>
        </ScrollView>
        
        <View style={styles.filterActions}>
          <ButtonComponent
            title="Clear All"
            variant="ghost"
            onPress={clearFilters}
            style={styles.clearBtn}
          />
          <ButtonComponent
            title="Apply Filters"
            variant="primary"
            onPress={() => {
              setShowFilters(false);
              fetchRooms();
            }}
            style={styles.applyBtn}
          />
        </View>
      </View>
    </Modal>
  );

  // Content
  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
          <Text style={styles.loadingText}>Finding perfect stays...</Text>
        </View>
      );
    }

    if (rooms.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <CardComponent style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No stays found</Text>
            <Text style={styles.emptyDescription}>
              Try adjusting your filters or search terms
            </Text>
            <ButtonComponent
              title="Clear Filters"
              variant="outline"
              onPress={clearFilters}
            />
          </CardComponent>
        </View>
      );
    }

    return (
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {viewMode === 'list' ? (
          <FlatList
            data={rooms}
            renderItem={({ item }) => (
              <RoomCardComponent 
                room={item} 
                onPress={() => navigation?.navigate('RoomDetails', { id: item.id })}
              />
            )}
            keyExtractor={(item, index) => item.id?.toString() || `room-${index}`}
            contentContainerStyle={styles.roomsList}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <View style={styles.mapPlaceholder}>
            <MapIcon size={64} color={COLORS.silver} />
            <Text style={styles.mapPlaceholderText}>Map View</Text>
            <Text style={styles.mapPlaceholderSubtext}>
              {rooms.length} properties found
            </Text>
          </View>
        )}
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {renderSearchHeader()}
      {renderContent()}
      {renderFilterModal()}
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.dark 
  },
  header: { 
    paddingTop: Platform.OS === 'ios' ? 60 : 40, 
    paddingHorizontal: spacing[4], 
    paddingBottom: spacing[4], 
    backgroundColor: COLORS.dark, 
    borderBottomWidth: 1, 
    borderBottomColor: 'rgba(255,255,255,0.05)' 
  },
  searchContainer: {
    marginBottom: spacing[3],
  },
  searchInput: {
    marginBottom: 0,
  },
  filterBtn: { 
    padding: spacing[2], 
    borderRadius: borderRadius.md, 
    backgroundColor: 'rgba(255,255,255,0.1)' 
  },
  filterBtnActive: { 
    backgroundColor: COLORS.accent 
  },
  viewToggleContainer: {
    flexDirection: 'row',
    gap: spacing[3],
  },
  viewToggleBtn: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  locationBtn: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[4],
  },
  loadingText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing[6],
  },
  emptyCard: {
    padding: spacing[6],
    alignItems: 'center',
    width: '100%',
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
  },
  emptyTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing[3],
    textAlign: 'center',
  },
  emptyDescription: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    textAlign: 'center',
    marginBottom: spacing[6],
  },
  roomsList: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[25],
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(64, 61, 57, 0.3)',
  },
  mapPlaceholderText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    marginTop: spacing[4],
  },
  mapPlaceholderSubtext: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginTop: spacing[2],
  },
  
  // Filter Modal
  filterModal: {
    flex: 1,
    backgroundColor: COLORS.dark,
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[4],
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(204, 197, 185, 0.1)',
  },
  filterTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  filterContent: {
    flex: 1,
    padding: spacing[4],
  },
  filterSection: {
    marginBottom: spacing[4],
    padding: spacing[4],
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
  },
  filterSectionTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.semibold,
    marginBottom: spacing[3],
  },
  priceRangeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  priceInput: {
    flex: 1,
  },
  priceSeparator: {
    color: COLORS.silver,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
  },
  dateInput: {
    marginBottom: spacing[3],
  },
  filterActions: {
    flexDirection: 'row',
    padding: spacing[4],
    gap: spacing[3],
    borderTopWidth: 1,
    borderTopColor: 'rgba(204, 197, 185, 0.1)',
  },
  clearBtn: {
    flex: 1,
  },
  applyBtn: {
    flex: 1,
  },
  
  // Fallback styles
  fallbackInputContainer: {
    position: 'relative',
    marginBottom: spacing[3],
  },
  fallbackInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: borderRadius.lg,
    padding: spacing[4],
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  fallbackInputLeftIcon: {
    position: 'absolute',
    left: spacing[4],
    top: '50%',
    marginTop: -9,
    zIndex: 1,
  },
  fallbackInputRightIcon: {
    position: 'absolute',
    right: spacing[2],
    top: '50%',
    marginTop: -9,
    zIndex: 1,
  },
  fallbackButton: {
    backgroundColor: COLORS.accent,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackButtonPrimary: {
    backgroundColor: COLORS.accent,
  },
  fallbackButtonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  fallbackButtonGhost: {
    backgroundColor: 'transparent',
  },
  fallbackButtonText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  fallbackCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    padding: spacing[4],
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  fallbackRoomCard: {
    backgroundColor: 'rgba(64, 61, 57, 0.65)',
    borderRadius: borderRadius.xl,
    marginBottom: spacing[4],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(204, 197, 185, 0.1)',
  },
  fallbackRoomImage: {
    width: '100%',
    height: 200,
  },
  fallbackRoomContent: {
    padding: spacing[4],
  },
  fallbackRoomTitle: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing[1],
  },
  fallbackRoomLocation: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    marginBottom: spacing[2],
  },
  fallbackRoomMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fallbackRoomRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[1],
  },
  fallbackRoomRatingText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  fallbackRoomPrice: {
    color: COLORS.accent,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.bold,
  },
});
