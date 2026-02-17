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
} from 'react-native';
import { Search, Map as MapIcon, List, SlidersHorizontal, MapPin, X, Calendar, Users, DollarSign } from 'lucide-react-native';
import { COLORS, colors, spacing, borderRadius, typography } from '../theme';
import { Button, Input, Card } from '../components/ui';
import { RoomCard } from '../components/rooms/RoomCard';
import RoomMapView from '../components/rooms/RoomMapView';
import * as Location from 'expo-location';
import { roomsAPI } from '../services/api';
import { amenityService } from '../services/amenityService';

export default function ExploreScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [coords, setCoords] = useState(null);

  // State for filters, aligned with backend API parameters
  const [filters, setFilters] = useState({
    search: '',
    startDate: '', // 'YYYY-MM-DDTHH:mm:ss.sssZ'
    endDate: '',   // 'YYYY-MM-DDTHH:mm:ss.sssZ'
    minPrice: '',
    maxPrice: '',
    guests: '',
    // Location filters can be handled separately if needed
  });
  const [selectedAmenities, setSelectedAmenities] = useState([]);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Debounced search effect
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchRooms(coords);
    }, 500); // 500ms debounce
    return () => clearTimeout(handler);
  }, [filters.search]);


  const fetchRooms = useCallback(async (currentCoords = coords) => {
    setLoading(true);
    try {
      const params = { ...filters };

      // Clean up empty filters
      Object.keys(params).forEach(key => {
        if (!params[key]) delete params[key];
      });

      if (selectedAmenities.length > 0) {
        params.amenities = selectedAmenities.join(',');
      }

      // Add location params if available
      if (currentCoords) {
        params.lat = currentCoords.latitude;
        params.lng = currentCoords.longitude;
        params.radius = 50; // Example radius in km
      }

      const response = await roomsAPI.getAll(params);
      // Ensure we handle cases where response.data might not be an array
      setRooms(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Fetch Rooms Error:', err.response ? err.response.data : err.message);
      Alert.alert("Error", "Could not fetch available stays. Please try again later.");
      setRooms([]);
    } finally {
      setLoading(false);
    }
  }, [filters, selectedAmenities, coords]);

  useEffect(() => {
    const initialLoad = async () => {
      // Fetch amenities for the filter panel
      try {
        // Assuming roomsAPI can also provide amenities
        const amenitiesResponse = await roomsAPI.getAmenities();
        setAmenities(amenitiesResponse.data || []);
      } catch (error) {
        console.error('Failed to fetch amenities:', error);
      }
      // Initial fetch of rooms
      fetchRooms();
    };
    initialLoad();
  }, [fetchRooms]);

  const handleUpdateSearch = () => {
    setShowFilters(false);
    fetchRooms();
  };

  const toggleViewMode = () => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: Platform.OS !== 'web' }).start(() => {
      setViewMode(prev => prev === 'list' ? 'map' : 'list');
      Animated.timing(fadeAnim, { toValue: 1, duration: 250, useNativeDriver: Platform.OS !== 'web' }).start();
    });
  };

  const requestLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
        Alert.alert("Permission Denied", "Location access is needed to find nearby stays.");
        return;
    };
    let location = await Location.getCurrentPositionAsync({});
    setCoords(location.coords);
    fetchRooms(location.coords);
  };

  const toggleAmenity = (amenityId) => {
    setSelectedAmenities(prev =>
      prev.includes(amenityId) ? prev.filter(id => id !== amenityId) : [...prev, amenityId]
    );
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const renderSearchHeader = () => (
    <View style={styles.header}>
      <View style={styles.searchContainer}>
        <Input
          value={filters.search}
          onChangeText={(text) => handleFilterChange('search', text)}
          placeholder="Search destinations..."
          leftIcon={<Search color={COLORS.silver} size={18} />}
          rightIcon={
            <TouchableOpacity 
              style={[styles.filterBtn, showFilters && styles.filterBtnActive]} 
              onPress={() => setShowFilters(!showFilters)}
              accessible={true}
              accessibilityLabel="Toggle filters"
              accessibilityRole="button"
            >
              <SlidersHorizontal color={showFilters ? COLORS.cream : COLORS.silver} size={18} />
            </TouchableOpacity>
          }
          variant="filled"
          style={styles.searchInput}
        />
      </View>
      
      <View style={styles.viewToggleContainer}>
        <TouchableOpacity 
          style={styles.viewToggleBtn}
          onPress={toggleViewMode}
          accessible={true}
          accessibilityLabel={`Switch to ${viewMode === 'list' ? 'map' : 'list'} view`}
          accessibilityRole="button"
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
          accessible={true}
          accessibilityLabel="Use my location"
          accessibilityRole="button"
        >
          <MapPin color={COLORS.accent} size={20} />
        </TouchableOpacity>
      </View>
    </View>
  );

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
          <TouchableOpacity 
            onPress={() => setShowFilters(false)}
            accessible={true}
            accessibilityLabel="Close filters"
            accessibilityRole="button"
          >
            <X color={COLORS.cream} size={24} />
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.filterContent} showsVerticalScrollIndicator={false}>
          <Card variant="glass" style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Price Range</Text>
            <View style={styles.priceRangeContainer}>
              <Input
                value={filters.minPrice}
                onChangeText={(text) => handleFilterChange('minPrice', text)}
                placeholder="Min price"
                leftIcon={<DollarSign color={COLORS.silver} size={16} />}
                keyboardType="numeric"
                style={styles.priceInput}
              />
              <Text style={styles.priceSeparator}>-</Text>
              <Input
                value={filters.maxPrice}
                onChangeText={(text) => handleFilterChange('maxPrice', text)}
                placeholder="Max price"
                leftIcon={<DollarSign color={COLORS.silver} size={16} />}
                keyboardType="numeric"
                style={styles.priceInput}
              />
            </View>
          </Card>

          <Card variant="glass" style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Guests</Text>
            <Input
              value={filters.guests}
              onChangeText={(text) => handleFilterChange('guests', text)}
              placeholder="Number of guests"
              leftIcon={<Users color={COLORS.silver} size={16} />}
              keyboardType="numeric"
              style={styles.guestInput}
            />
          </Card>

          <Card variant="glass" style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Dates</Text>
            <Input
              value={filters.startDate}
              onChangeText={(text) => handleFilterChange('startDate', text)}
              placeholder="Check-in date"
              leftIcon={<Calendar color={COLORS.silver} size={16} />}
              style={styles.dateInput}
            />
            <Input
              value={filters.endDate}
              onChangeText={(text) => handleFilterChange('endDate', text)}
              placeholder="Check-out date"
              leftIcon={<Calendar color={COLORS.silver} size={16} />}
              style={styles.dateInput}
            />
          </Card>

          {amenities.length > 0 && (
            <Card variant="glass" style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Amenities</Text>
              <View style={styles.amenitiesGrid}>
                {amenities.map((amenity) => (
                  <TouchableOpacity
                    key={amenity.id}
                    style={[
                      styles.amenityChip,
                      selectedAmenities.includes(amenity.id) && styles.amenityChipSelected
                    ]}
                    onPress={() => toggleAmenity(amenity.id)}
                    accessible={true}
                    accessibilityLabel={`Toggle ${amenity.name}`}
                    accessibilityRole="button"
                  >
                    <Text style={[
                      styles.amenityChipText,
                      selectedAmenities.includes(amenity.id) && styles.amenityChipTextSelected
                    ]}>
                      {amenity.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
          )}
        </ScrollView>
        
        <View style={styles.filterActions}>
          <Button
            title="Clear All"
            variant="ghost"
            onPress={() => {
              setFilters({
                search: '',
                startDate: '',
                endDate: '',
                minPrice: '',
                maxPrice: '',
                guests: '',
              });
              setSelectedAmenities([]);
            }}
            style={styles.clearBtn}
          />
          <Button
            title="Apply Filters"
            variant="primary"
            onPress={handleUpdateSearch}
            style={styles.applyBtn}
          />
        </View>
      </View>
    </Modal>
  );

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
          <Card variant="glass" style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No stays found</Text>
            <Text style={styles.emptyDescription}>
              Try adjusting your filters or search terms
            </Text>
            <Button
              title="Clear Filters"
              variant="outline"
              onPress={() => {
                setFilters({
                  search: '',
                  startDate: '',
                  endDate: '',
                  minPrice: '',
                  maxPrice: '',
                  guests: '',
                });
                setSelectedAmenities([]);
              }}
              style={styles.clearFiltersBtn}
            />
          </Card>
        </View>
      );
    }

    return (
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {viewMode === 'list' ? (
          <FlatList
            data={rooms}
            renderItem={({ item }) => (
              <RoomCard 
                room={item} 
                onPress={() => navigation.navigate('RoomDetails', { id: item.id })}
              />
            )}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.roomsList}
            showsVerticalScrollIndicator={false}
          />
        ) : (
          <RoomMapView 
            rooms={rooms} 
            onRoomPress={(room) => navigation.navigate('RoomDetails', { id: room.id })}
          />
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

// Modern styles with design system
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
    backgroundColor: colors.glass.medium,
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.glass.border,
  },
  locationBtn: {
    backgroundColor: colors.glass.medium,
    padding: spacing[3],
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.glass.border,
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
    lineHeight: typography.lineHeight.relaxed,
  },
  clearFiltersBtn: {
    minWidth: 120,
  },
  roomsList: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[4],
    paddingBottom: spacing[25],
  },
  
  // Filter Modal Styles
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
    borderBottomColor: colors.glass.border,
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
  guestInput: {
    marginBottom: 0,
  },
  dateInput: {
    marginBottom: spacing[3],
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  amenityChip: {
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[2],
    borderRadius: borderRadius.lg,
    backgroundColor: colors.glass.background,
    borderWidth: 1,
    borderColor: colors.glass.border,
  },
  amenityChipSelected: {
    backgroundColor: colors.primary[500],
    borderColor: colors.primary[500],
  },
  amenityChipText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
  },
  amenityChipTextSelected: {
    color: COLORS.neutral[0],
  },
  filterActions: {
    flexDirection: 'row',
    padding: spacing[4],
    gap: spacing[3],
    borderTopWidth: 1,
    borderTopColor: colors.glass.border,
  },
  clearBtn: {
    flex: 1,
  },
  applyBtn: {
    flex: 1,
  },
});
