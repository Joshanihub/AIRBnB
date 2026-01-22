import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { COLORS } from '../../theme/colors';

const { width, height } = Dimensions.get('window');

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#303030" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
];

export default function RoomMapView({ rooms, coords, onMarkerPress }) {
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
  priceMarker: { backgroundColor: COLORS.accent, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 2, borderColor: COLORS.cream, elevation: 5 },
  markerText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 12 },
});
