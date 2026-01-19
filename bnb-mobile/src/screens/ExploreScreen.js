import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  FlatList,
  Dimensions,
  Platform,
  Animated
} from 'react-native';
import { Search, Map as MapIcon, List, SlidersHorizontal, MapPin, X } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { RoomCard } from '../components/rooms/RoomCard';
import * as Location from 'expo-location';
import axios from 'axios';
import { API_URL } from '../config/api';

// Conditional Import for Native Maps
let MapView, Marker, PROVIDER_GOOGLE;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
}

const AMENITY_OPTIONS = ['WiFi', 'Gym', 'AC', 'Bar', 'BBQ', 'Pool', 'Parking'];
const { width, height } = Dimensions.get('window');

export default function ExploreScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [coords, setCoords] = useState(null);

  const [filters, setFilters] = useState({
    check_in: '',
    check_out: '',
    min_price: '',
    max_price: '',
    capacity: '',
    radius: '50'
  });
  const [selectedAmenities, setSelectedAmenities] = useState([]);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const fetchRooms = async (currentCoords = coords) => {
    setLoading(true);
    try {
      let params = new URLSearchParams();
      if (currentCoords) {
        params.append('lat', currentCoords.latitude);
        params.append('lng', currentCoords.longitude);
        params.append('radius', filters.radius);
      }
      if (filters.check_in) params.append('check_in', filters.check_in);
      if (filters.check_out) params.append('check_out', filters.check_out);
      if (filters.min_price) params.append('min_price', filters.min_price);
      if (filters.max_price) params.append('max_price', filters.max_price);
      if (filters.capacity) params.append('capacity', filters.capacity);

      selectedAmenities.forEach(a => params.append('amenities', a));

      const response = await axios.get(`${API_URL}/rooms?${params.toString()}`);
      setRooms(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.log('Fetch Error:', err.message);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const toggleViewMode = () => {
    if (Platform.OS === 'web') {
      Alert.alert("Notice", "Map view is only available on native devices.");
      return;
    }
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true
    }).start(() => {
      setViewMode(prev => prev === 'list' ? 'map' : 'list');
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true
      }).start();
    });
  };

  const requestLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    let location = await Location.getCurrentPositionAsync({});
    setCoords(location.coords);
    fetchRooms(location.coords);
  };

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Search color={COLORS.silver} size={18} opacity={0.5} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search coastal stays..."
            placeholderTextColor={COLORS.silver + '40'}
          />
          <TouchableOpacity 
            style={[styles.filterBtn, showFilters && styles.filterBtnActive]}
            onPress={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal color={showFilters ? COLORS.cream : COLORS.silver} size={18} />
          </TouchableOpacity>
        </View>

        {showFilters && (
          <View style={styles.filterPanel}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.amenityScroll}>
              {AMENITY_OPTIONS.map(a => (
                <TouchableOpacity 
                  key={a} 
                  onPress={() => toggleAmenity(a)}
                  style={[styles.amenityTab, selectedAmenities.includes(a) && styles.amenityTabActive]}
                >
                  <Text style={[styles.amenityTabText, selectedAmenities.includes(a) && styles.activeText]}>{a}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.grid}>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Check In</Text>
                <TextInput style={styles.filterInput} placeholder="YYYY-MM-DD" placeholderTextColor={COLORS.silver + '20'} value={filters.check_in} onChangeText={t => setFilters({...filters, check_in: t})} />
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Guests</Text>
                <TextInput style={styles.filterInput} placeholder="1" keyboardType="numeric" placeholderTextColor={COLORS.silver + '20'} value={filters.capacity} onChangeText={t => setFilters({...filters, capacity: t})} />
              </View>
            </View>

            <View style={styles.row}>
               <TouchableOpacity 
                style={[styles.locationBtn, coords && styles.locationBtnActive]}
                onPress={requestLocation}
               >
                 <MapPin color={coords ? COLORS.cream : COLORS.accent} size={16} />
                 <Text style={[styles.locationBtnText, coords && {color: COLORS.cream}]}>
                   {coords ? 'Near You Active' : 'Use My Location'}
                 </Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.updateBtn} onPress={() => { fetchRooms(); setShowFilters(false); }}>
                  <Text style={styles.updateBtnText}>Update Search</Text>
               </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={COLORS.accent} size="large" />
            <Text style={styles.loadingText}>Loading stays...</Text>
          </View>
        ) : viewMode === 'list' || Platform.OS === 'web' ? (
          <FlatList
            data={rooms}
            keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => navigation.navigate('RoomDetails', { id: item.id })}
                style={{ marginBottom: 32 }}
              >
                <RoomCard room={item} />
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <View style={styles.empty}>
                <X color={COLORS.silver} size={40} opacity={0.1} />
                <Text style={styles.emptyText}>No available stays found</Text>
              </View>
            }
          />
        ) : (
          <View style={styles.mapContainer}>
            {MapView && (
              <MapView
                provider={PROVIDER_GOOGLE}
                style={styles.map}
                customMapStyle={darkMapStyle}
                initialRegion={{
                  latitude: coords?.latitude || -1.28,
                  longitude: coords?.longitude || 36.8,
                  latitudeDelta: 0.1,
                  longitudeDelta: 0.1,
                }}
              >
                {rooms.map(room => (
                  <Marker
                    key={room.id}
                    coordinate={{
                      latitude: parseFloat(room.latitude) || 0,
                      longitude: parseFloat(room.longitude) || 0
                    }}
                    onCalloutPress={() => navigation.navigate('RoomDetails', { id: room.id })}
                  >
                    <View style={styles.priceMarker}>
                      <Text style={styles.markerText}>${room.price_per_night}</Text>
                    </View>
                  </Marker>
                ))}
              </MapView>
            )}
          </View>
        )}
      </Animated.View>

      {Platform.OS !== 'web' && (
        <TouchableOpacity
          style={styles.viewToggle}
          onPress={toggleViewMode}
        >
          {viewMode === 'list' ? (
            <>
              <MapIcon color={COLORS.cream} size={20} />
              <Text style={styles.toggleText}>Map</Text>
            </>
          ) : (
            <>
              <List color={COLORS.cream} size={20} />
              <Text style={styles.toggleText}>List</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 24, paddingBottom: 24, backgroundColor: COLORS.dark, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, gap: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  searchInput: { flex: 1, color: COLORS.cream, fontSize: 14, fontWeight: '500' },
  filterBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  filterBtnActive: { backgroundColor: COLORS.accent },
  filterPanel: { marginTop: 24, gap: 20 },
  amenityScroll: { flexDirection: 'row', marginBottom: 4 },
  amenityTab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  amenityTabActive: { backgroundColor: COLORS.accent + '20', borderColor: COLORS.accent },
  amenityTabText: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  activeText: { color: COLORS.accent },
  grid: { flexDirection: 'row', gap: 12 },
  filterGroup: { flex: 1 },
  filterLabel: { color: COLORS.silver, fontSize: 9, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 8, opacity: 0.4 },
  filterInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 12, color: COLORS.cream, fontSize: 13, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  row: { flexDirection: 'row', gap: 12, marginTop: 8 },
  locationBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, borderRadius: 16, backgroundColor: 'rgba(235, 94, 40, 0.1)', borderWidth: 1, borderColor: 'rgba(235, 94, 40, 0.2)' },
  locationBtnActive: { backgroundColor: COLORS.accent },
  locationBtnText: { color: COLORS.accent, fontSize: 12, fontWeight: 'bold' },
  updateBtn: { flex: 1, backgroundColor: COLORS.accent, borderRadius: 16, padding: 14, alignItems: 'center', justifyContent: 'center' },
  updateBtnText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 13 },
  list: { padding: 24, paddingBottom: 120 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2, marginTop: 20, opacity: 0.4 },
  empty: { flex: 1, marginTop: 100, alignItems: 'center', gap: 16 },
  emptyText: { color: COLORS.silver, opacity: 0.4, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 },
  mapContainer: { flex: 1 },
  map: { width: width, height: height },
  priceMarker: { backgroundColor: COLORS.accent, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 2, borderColor: COLORS.cream, elevation: 5 },
  markerText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 12 },
  viewToggle: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: COLORS.dark, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25, elevation: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  toggleText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 14 }
});

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#303030" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
];
