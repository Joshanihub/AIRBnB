import React from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';import { Colors } from '../../constants/colors';


// Hardcoded colors to prevent import errors
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
};

// Only import MapView on native platforms
let MapView, Marker, PROVIDER_GOOGLE;
if (Platform.OS !== 'web') {
  const maps = require('react-native-maps');
  MapView = maps.default;
  Marker = maps.Marker;
  PROVIDER_GOOGLE = maps.PROVIDER_GOOGLE;
}

const { width, height } = Dimensions.get('window');

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#303030" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": Colors.black }] }
];

export default function RoomMapView({ rooms, coords, onMarkerPress }) {
  // Web fallback - show placeholder instead of map
  if (Platform.OS === 'web' || !MapView) {
    return (
      <View style={styles.mapContainer}>
        <View style={styles.webPlaceholder}>
          <Text style={styles.placeholderText}>Map View</Text>
          <Text style={styles.placeholderSubtext}>
            {rooms?.length || 0} properties found
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mapContainer}>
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
            onCalloutPress={() => onMarkerPress(room.id)}
          >
            <View style={styles.priceMarker}>
              <Text style={styles.markerText}>${room.price_per_night}</Text>
            </View>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: { flex: 1 },
  map: { width: width, height: height },
  webPlaceholder: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: COLORS.dark,
    borderWidth: 2,
    borderColor: COLORS.silver
  },
  placeholderText: { 
    color: COLORS.silver, 
    fontSize: 18, 
    fontWeight: '600' 
  },
  placeholderSubtext: { 
    color: COLORS.silver, 
    fontSize: 14, 
    marginTop: 8,
    opacity: 0.7
  },
  priceMarker: { backgroundColor: COLORS.accent, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 2, borderColor: COLORS.cream, elevation: 5 },
  markerText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 12 },
});
