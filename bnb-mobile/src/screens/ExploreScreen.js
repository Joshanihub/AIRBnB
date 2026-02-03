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
  Animated,
  Alert
} from 'react-native';
import { Search, Map as MapIcon, List, SlidersHorizontal, MapPin, X } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { RoomCard } from '../components/rooms/RoomCard';
import RoomMapView from '../components/rooms/RoomMapView'; // Platform-aware component
import * as Location from 'expo-location';
import axios from 'axios';
import { API_URL } from '../config/api';
import { amenityService } from '../services/amenityService';

export default function ExploreScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [amenities, setAmenities] = useState([]);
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
      setRooms(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch (err) {
      console.log('Fetch Error:', err.message);
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchAmenities = async () => {
      try {
        const response = await amenityService.getAll();
        setAmenities(response.data || []);
      } catch (error) {
        console.error('Failed to fetch amenities:', error);
        setAmenities([]);
      }
    };

    fetchAmenities();
    fetchRooms();
  }, []);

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
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    let location = await Location.getCurrentPositionAsync({});
    setCoords(location.coords);
    fetchRooms(location.coords);
  };

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev => {
      return prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity];
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Search color={COLORS.silver} size={18} opacity={0.5} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search stays..."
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
              {amenities.map(a => (
                <TouchableOpacity
                  key={a.name}
                  onPress={() => toggleAmenity(a.name)}
                  style={[styles.amenityTab, selectedAmenities.includes(a.name) && styles.amenityTabActive]}
                >
                  <Text style={[styles.amenityTabText, selectedAmenities.includes(a.name) && styles.activeText]}>{a.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.grid}>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Check in</Text>
                <TextInput style={styles.filterInput} placeholder="YYYY-MM-DD" placeholderTextColor={COLORS.silver + '20'} value={filters.check_in} onChangeText={t => {
                  setFilters({...filters, check_in: t});
                }} />
              </View>
              <View style={styles.filterGroup}>
                <Text style={styles.filterLabel}>Guests</Text>
                <TextInput style={styles.filterInput} placeholder="1" keyboardType="numeric" placeholderTextColor={COLORS.silver + '20'} value={filters.capacity} onChangeText={t => {
                  setFilters({...filters, capacity: t});
                }} />
              </View>
            </View>

            <View style={styles.row}>
               <TouchableOpacity 
                style={[styles.locationBtn, coords && styles.locationBtnActive]}
                onPress={requestLocation}
               >
                 <MapPin color={coords ? COLORS.cream : COLORS.accent} size={16} />
                 <Text style={[styles.locationBtnText, coords && {color: COLORS.cream}]}>
                   {coords ? 'Near you active' : 'Near me'}
                 </Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.updateBtn} onPress={() => { fetchRooms(); setShowFilters(false); }}>
                  <Text style={styles.updateBtnText}>Update search</Text>
               </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color={COLORS.accent} size="large" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : viewMode === 'list' ? (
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
                <Text style={styles.emptyText}>No stays available right now</Text>
              </View>
            }
          />
        ) : (
          <RoomMapView
            rooms={rooms}
            coords={coords}
            onMarkerPress={(id) => navigation.navigate('RoomDetails', { id })}
          />
        )}
      </Animated.View>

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
  viewToggle: { position: 'absolute', bottom: 30, alignSelf: 'center', backgroundColor: COLORS.dark, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 25, elevation: 10, boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.3)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  toggleText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 14 }
});
