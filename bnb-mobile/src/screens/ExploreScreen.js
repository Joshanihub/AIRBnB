import React, { useState, useCallback, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput,
  ActivityIndicator,
  Flat_List,
  Dimensions
} from 'react-native';
import { Search, Calendar, MapPin, SlidersHorizontal, ChevronRight, Navigation } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { RoomCard } from '../components/rooms/RoomCard';
import * as Location from 'expo-location';
import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1'; // Update with your actual IP

export default function ExploreScreen({ navigation }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [coords, setCoords] = useState(null);

  // Filter States
  const [filters, setFilters] = useState({
    check_in: '',
    check_out: '',
    min_price: '',
    max_price: '',
    radius: '50'
  });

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

      const response = await axios.get(`${API_URL}/rooms?${params.toString()}`);
      setRooms(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const requestLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    let location = await Location.getCurrentPositionAsync({});
    setCoords(location.coords);
    fetchRooms(location.coords);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Search color={COLORS.silver} size={20} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search coastal stays..."
            placeholderTextColor={COLORS.silver + '60'}
          />
          <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
            <SlidersHorizontal color={showFilters ? COLORS.accent : COLORS.cream} size={20} />
          </TouchableOpacity>
        </View>

        {showFilters && (
          <View style={styles.filterPanel}>
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.filterLabel}>Check In</Text>
                <TextInput 
                  style={styles.filterInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.silver + '30'}
                  value={filters.check_in}
                  onChangeText={(t) => setFilters({...filters, check_in: t})}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.filterLabel}>Check Out</Text>
                <TextInput 
                  style={styles.filterInput}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.silver + '30'}
                  value={filters.check_out}
                  onChangeText={(t) => setFilters({...filters, check_out: t})}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.filterLabel}>Min Price ($)</Text>
                <TextInput 
                  style={styles.filterInput}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={COLORS.silver + '30'}
                  value={filters.min_price}
                  onChangeText={(t) => setFilters({...filters, min_price: t})}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.filterLabel}>Max Price ($)</Text>
                <TextInput 
                  style={styles.filterInput}
                  keyboardType="numeric"
                  placeholder="1000+"
                  placeholderTextColor={COLORS.silver + '30'}
                  value={filters.max_price}
                  onChangeText={(t) => setFilters({...filters, max_price: t})}
                />
              </View>
            </View>

            <View style={styles.row}>
               <TouchableOpacity 
                style={[styles.locationBtn, coords && styles.locationBtnActive]}
                onPress={requestLocation}
               >
                 <MapPin color={coords ? COLORS.cream : COLORS.accent} size={18} />
                 <Text style={[styles.locationBtnText, coords && {color: COLORS.cream}]}>
                   {coords ? 'Near You Active' : 'Filter by Distance'}
                 </Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.updateBtn} onPress={() => fetchRooms()}>
                  <Text style={styles.updateBtnText}>Update Search</Text>
               </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {rooms.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No available rooms found</Text>
            </View>
          ) : (
            rooms.map((room) => (
              <TouchableOpacity 
                key={room.id}
                onPress={() => navigation.navigate('RoomDetails', { id: room.id })}
                style={{ marginBottom: 24 }}
              >
                <RoomCard room={room} />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: 60, paddingHorizontal: 24, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.glass, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 12, gap: 12 },
  searchInput: { flex: 1, color: COLORS.cream, fontSize: 14, fontWeight: '500' },
  filterPanel: { marginTop: 24, gap: 16 },
  row: { flexDirection: 'row', gap: 12 },
  filterLabel: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, opacity: 0.5 },
  filterInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 12, color: COLORS.cream, fontSize: 14, borderWeight: 1, borderColor: 'rgba(255,255,255,0.1)' },
  locationBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, backgroundColor: 'rgba(235, 94, 40, 0.1)', borderWeight: 1, borderColor: 'rgba(235, 94, 40, 0.2)' },
  locationBtnActive: { backgroundColor: COLORS.accent },
  locationBtnText: { color: COLORS.accent, fontSize: 12, fontWeight: 'bold' },
  updateBtn: { flex: 1, backgroundColor: COLORS.accent, borderRadius: 12, padding: 12, alignItems: 'center', justifyContent: 'center' },
  updateBtnText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 12 },
  list: { padding: 24, paddingBottom: 100 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, marginTop: 100, alignItems: 'center' },
  emptyText: { color: COLORS.silver, opacity: 0.4, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 }
});
