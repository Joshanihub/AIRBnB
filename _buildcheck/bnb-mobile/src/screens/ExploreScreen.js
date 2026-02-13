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
  ScrollView
} from 'react-native';
import { Search, Map as MapIcon, List, SlidersHorizontal, MapPin, X } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { RoomCard } from '../components/rooms/RoomCard';
import RoomMapView from '../components/rooms/RoomMapView';
import * as Location from 'expo-location';
import { roomsAPI } from '../services/api'; // Use the centralized API service
import { amenityService } from '../services/amenityService'; // This can be removed if amenities are fetched via roomsApi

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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Search color={COLORS.silver} size={18} opacity={0.5} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search destinations..."
            placeholderTextColor={COLORS.silver + '40'}
            value={filters.search}
            onChangeText={(text) => handleFilterChange('search', text)}
          />
          <TouchableOpacity style={[styles.filterBtn, showFilters && styles.filterBtnActive]} onPress={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal color={showFilters ? COLORS.cream : COLORS.silver} size={18} />
          </TouchableOpacity>
        </View>

        {showFilters && (
          <View style={styles.filterPanel}>
            <Text style={styles.filterTitle}>Filter by</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {amenities.map(a => (
                <TouchableOpacity
                  key={a.id}
                  onPress={() => toggleAmenity(a.id)}
                  style={[styles.amenityTab, selectedAmenities.includes(a.id) && styles.amenityTabActive]}
                >
                  <Text style={[styles.amenityTabText, selectedAmenities.includes(a.id) && styles.activeText]}>{a.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.grid}>
                 <TextInput style={styles.filterInput} placeholder="Min Price" keyboardType="numeric" value={filters.minPrice} onChangeText={t => handleFilterChange('minPrice', t)} />
                 <TextInput style={styles.filterInput} placeholder="Max Price" keyboardType="numeric" value={filters.maxPrice} onChangeText={t => handleFilterChange('maxPrice', t)} />
                 <TextInput style={styles.filterInput} placeholder="Guests" keyboardType="numeric" value={filters.guests} onChangeText={t => handleFilterChange('guests', t)} />
            </View>

            <View style={styles.row}>
               <TouchableOpacity style={[styles.locationBtn, coords && styles.locationBtnActive]} onPress={requestLocation}>
                 <MapPin color={coords ? COLORS.cream : COLORS.accent} size={16} />
                 <Text style={[styles.locationBtnText, coords && {color: COLORS.cream}]}>{coords ? 'Using your location' : 'Search near me'}</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.updateBtn} onPress={handleUpdateSearch}>
                  <Text style={styles.updateBtnText}>Search</Text>
               </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {loading ? (
          <View style={styles.center}><ActivityIndicator color={COLORS.accent} size="large" /></View>
        ) : viewMode === 'list' ? (
          <FlatList
            data={rooms}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <TouchableOpacity onPress={() => navigation.navigate('RoomDetails', { id: item.id })}>
                <RoomCard room={item} />
              </TouchableOpacity>
            )}
            ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>No results found.</Text></View>}
          />
        ) : (
          <RoomMapView rooms={rooms} coords={coords} onMarkerPress={(id) => navigation.navigate('RoomDetails', { id })} />
        )}
      </Animated.View>

      {!showFilters && (
        <TouchableOpacity style={styles.viewToggle} onPress={toggleViewMode}>
            {viewMode === 'list' ? <MapIcon color={COLORS.cream} size={20} /> : <List color={COLORS.cream} size={20} />}
            <Text style={styles.toggleText}>{viewMode === 'list' ? 'Map' : 'List'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// Add new styles and update existing ones as needed
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 20, paddingBottom: 15, backgroundColor: COLORS.dark, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  searchInput: { flex: 1, color: COLORS.cream, fontSize: 16, marginLeft: 10 },
  filterBtn: { padding: 8, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.1)' },
  filterBtnActive: { backgroundColor: COLORS.accent },
  filterPanel: { marginTop: 15, gap: 15 },
  filterTitle: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold', marginBottom: 5 },
  amenityTab: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  amenityTabActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  amenityTabText: { color: COLORS.silver, fontSize: 12 },
  activeText: { color: COLORS.cream },
  grid: { flexDirection: 'row', gap: 10 },
  filterInput: { flex: 1, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10, padding: 12, color: COLORS.cream, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  row: { flexDirection: 'row', gap: 10 },
  locationBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)' },
  locationBtnActive: { backgroundColor: COLORS.accent },
  locationBtnText: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  updateBtn: { flex: 1, backgroundColor: COLORS.accent, borderRadius: 10, padding: 14, alignItems: 'center', justifyContent: 'center' },
  updateBtnText: { color: COLORS.cream, fontWeight: 'bold' },
  list: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { marginTop: 50, alignItems: 'center' },
  emptyText: { color: COLORS.silver, opacity: 0.6 },
  viewToggle: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: COLORS.dark, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25, elevation: 10, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  toggleText: { color: COLORS.cream, fontWeight: 'bold' }
});
