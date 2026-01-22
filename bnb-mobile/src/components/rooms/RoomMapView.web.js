import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';
import { MapPin } from 'lucide-react-native';

export default function RoomMapView() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <MapPin color={COLORS.accent} size={48} opacity={0.2} />
        <Text style={styles.title}>Interactive Map</Text>
        <Text style={styles.subtitle}>
          The interactive map explorer is optimized for native Android and iOS devices.
          Please use the mobile app for the full geographical experience.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: 40,
    borderRadius: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    maxWidth: 400,
  },
  title: {
    color: COLORS.cream,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  subtitle: {
    color: COLORS.silver,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    opacity: 0.6,
  }
});
