import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text, Animated, Platform, Linking, Alert } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { X, Minimize2, Maximize2, Navigation2, Map as MapIcon, ExternalLink } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import axios from 'axios';
import { API_URL } from '../config/api';
import { useAuth } from '../hooks/useAuth';

const NAV_TASK = 'NAV_TASK';

// Background task to sync location to server
TaskManager.defineTask(NAV_TASK, async ({ data: { locations }, error }) => {
  if (error) return;
  if (locations && locations[0]) {
    const { latitude, longitude } = locations[0].coords;
    // Note: In TaskManager, we can't use React hooks. We'd fetch tokens from Storage.
    console.log('Syncing Background Location:', latitude, longitude);
  }
});

export default function NavigationScreen({ route, navigation }) {
  const { bookingId, destination, roomName = "Destination" } = route.params || {};
  const { token } = useAuth();

  const [userLocation, setUserLocation] = useState(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [hasArrived, setHasArrived] = useState(false);
  const [distance, setDistance] = useState(null);
  const mapRef = useRef(null);

  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let locationSubscription;

    const startNav = async () => {
      const { status: fg } = await Location.requestForegroundPermissionsAsync();
      if (fg !== 'granted') {
        Alert.alert("Permission Required", "Location access is needed for navigation.");
        return;
      }

      // 1. Initial Sync - Mark as En Route
      updateBackendStatus('en_route');

      // 2. Foreground Tracking
      locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 3000,
          distanceInterval: 10,
        },
        (loc) => {
          const { latitude, longitude } = loc.coords;
          setUserLocation({ latitude, longitude });

          const d = calculateDistance(latitude, longitude, destination.latitude, destination.longitude);
          setDistance(d.toFixed(2));

          if (d < 0.05 && !hasArrived) {
            handleArrival();
          }
        }
      );

      // 3. Background Tracking (Production Level)
      const { status: bg } = await Location.requestBackgroundPermissionsAsync();
      if (bg === 'granted') {
        await Location.startLocationUpdatesAsync(NAV_TASK, {
          accuracy: Location.Accuracy.BestForNavigation,
          foregroundService: {
            notificationTitle: "AIRBnb Navigator",
            notificationBody: `Routing to ${roomName}. Tap to return.`,
            notificationColor: COLORS.accent,
          },
        });
      }
    };

    startNav();

    return () => {
      locationSubscription?.remove();
      Location.stopLocationUpdatesAsync(NAV_TASK);
    };
  }, []);

  const updateBackendStatus = async (status, lat, lng) => {
    try {
      if (!bookingId) return;
      await axios.patch(`${API_URL}/bookings/${bookingId}/navigation`, {
        status,
        lat: lat || userLocation?.latitude,
        lng: lng || userLocation?.longitude
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } catch (e) {
      console.log('Sync Error:', e.message);
    }
  };

  const handleArrival = () => {
    setHasArrived(true);
    updateBackendStatus('arrived');
    Location.stopLocationUpdatesAsync(NAV_TASK);
  };

  const openInExternalMap = () => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${destination.latitude},${destination.longitude}`;
    const label = roomName;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });
    Linking.openURL(url);
  };

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  };

  const toggleMinimize = () => {
    Animated.spring(scaleAnim, {
      toValue: isMinimized ? 1 : 0.4,
      useNativeDriver: true,
      friction: 8,
    }).start(() => setIsMinimized(!isMinimized));
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[
        styles.mapWrapper,
        isMinimized && styles.minimized,
        { transform: [{ scale: scaleAnim }] }
      ]}>
        <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFill}
          customMapStyle={darkMapStyle}
          showsUserLocation
          followsUserLocation
          showsMyLocationButton={false}
          // Enable Offline Caching
          cacheEnabled={true}
          loadingEnabled={true}
          initialRegion={{
            ...destination,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker coordinate={destination} title={roomName}>
            <View style={styles.destMarker}>
              <Navigation2 color={COLORS.cream} size={20} />
            </View>
          </Marker>

          {userLocation && (
            <Polyline
              coordinates={[userLocation, destination]}
              strokeWidth={4}
              strokeColor={COLORS.accent}
              lineDashPattern={[1, 5]}
            />
          )}
        </MapView>

        {isMinimized && (
          <TouchableOpacity style={styles.expandOverlay} onPress={toggleMinimize}>
             <Maximize2 color={COLORS.cream} size={30} />
             <Text style={styles.miniDist}>{distance} km</Text>
          </TouchableOpacity>
        )}
      </Animated.View>

      {!isMinimized && (
        <>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <X color={COLORS.cream} size={24} />
            </TouchableOpacity>
            <View style={{flex: 1, marginHorizontal: 15}}>
              <Text style={styles.destLabel}>Targeting</Text>
              <Text style={styles.destName} numberOfLines={1}>{roomName}</Text>
            </View>
            <TouchableOpacity onPress={openInExternalMap} style={styles.extBtn}>
              <ExternalLink color={COLORS.silver} size={20} />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleMinimize} style={styles.minBtn}>
              <Minimize2 color={COLORS.cream} size={24} />
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
             <View style={styles.statBox}>
                <Text style={styles.statVal}>{distance || '--'}</Text>
                <Text style={styles.statUnit}>KM REMAINING</Text>
             </View>
             <View style={[styles.statBox, {borderLeftWidth: 1, borderColor: 'rgba(255,255,255,0.1)'}]}>
                <Text style={styles.statVal}>{Math.round((distance || 0) * 2)}</Text>
                <Text style={styles.statUnit}>MINS ETA</Text>
             </View>
          </View>

          {hasArrived && (
            <View style={styles.arrivalCard}>
              <Text style={styles.arrivalText}>Arrival Point Reached</Text>
              <TouchableOpacity style={styles.finishBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.finishBtnText}>Finish Session</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  mapWrapper: { flex: 1, overflow: 'hidden' },
  minimized: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    width: Dimensions.get('window').width * 0.8,
    height: Dimensions.get('window').height * 0.6,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: COLORS.accent,
    elevation: 20,
    zIndex: 1000,
    backgroundColor: COLORS.dark,
  },
  expandOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniDist: { color: COLORS.accent, fontWeight: 'bold', marginTop: 10, fontSize: 18 },
  header: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(37, 36, 34, 0.95)',
    borderRadius: 24,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    elevation: 10,
  },
  destLabel: { color: COLORS.silver, fontSize: 10, textTransform: 'uppercase', fontWeight: '800' },
  destName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  extBtn: { marginRight: 15, padding: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12 },
  statsRow: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(37, 36, 34, 0.98)',
    borderRadius: 24,
    flexDirection: 'row',
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.accent + '40',
  },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { color: COLORS.cream, fontSize: 24, fontWeight: '900' },
  statUnit: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', marginTop: 4 },
  destMarker: { backgroundColor: COLORS.accent, padding: 10, borderRadius: 20, borderWidth: 2, borderColor: COLORS.cream },
  arrivalCard: { position: 'absolute', bottom: 0, left: 0, right: 0, top: 0, backgroundColor: 'rgba(37, 36, 34, 0.9)', justifyContent: 'center', alignItems: 'center', zIndex: 2000 },
  arrivalText: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  finishBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 50, paddingVertical: 15, borderRadius: 20 },
  finishBtnText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 18 },
});

const darkMapStyle = [
  { "elementType": "geometry", "stylers": [{ "color": "#212121" }] },
  { "elementType": "labels.icon", "stylers": [{ "visibility": "off" }] },
  { "elementType": "labels.text.fill", "stylers": [{ "color": "#757575" }] },
  { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#303030" }] },
  { "featureType": "water", "elementType": "geometry", "stylers": [{ "color": "#000000" }] }
];
