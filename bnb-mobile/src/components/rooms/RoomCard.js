import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { useTranslation } from '../../hooks/useTranslation';

// Hardcoded colors to prevent import errors
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: '#EB5E28',
  dark: '#252422',
  glass: '#403D39',
};

const RoomCard = ({ room }) => {
  const { formatPrice, t } = useTranslation();
  
  if (!room) return null;

  return (
    <View style={styles.card}>
      <View style={styles.imageContainer}>
        {room.images && room.images.length > 0 ? (
          <Image 
            source={{ uri: room.images[0] }} 
            style={styles.image} 
            accessibilityLabel={`${room.name} - Primary photo of the property`}
            alt={`${room.name} - Primary photo of the property`}
          />
        ) : (
          <View style={styles.noImage}>
            <Text style={styles.noImageText}>No Preview</Text>
          </View>
        )}
        <View style={styles.priceTag}>
          <Text style={styles.priceText}>{formatPrice(room.price_per_night, room.currency)}</Text>
          <Text style={styles.perNight}>/ {t('property.night') || 'night'}</Text>
        </View>
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name}>{room.name}</Text>
          <View style={[styles.status, room.is_active ? styles.available : styles.unavailable]}>
            <Text style={styles.statusText}>{room.is_active ? (t('common.available') || 'Available') : (t('common.unavailable') || 'Unavailable')}</Text>
          </View>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {room.description || 'Experience ultimate luxury in our well-appointed coastal suite.'}
        </Text>
        <View style={styles.services}>
          {room.services?.slice(0, 3).map(service => (
            <View key={service.id} style={styles.serviceTag}>
              <Text style={styles.serviceText}>{service.name}</Text>
            </View>
          )) || (
            <Text style={styles.noServices}>Curated Amenities</Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
    marginBottom: 16,
  },
  imageContainer: {
    height: 200,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: COLORS.silver,
    opacity: 0.2,
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  priceTag: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.dark + 'E6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceText: {
    color: COLORS.accent,
    fontWeight: 'bold',
    fontSize: 16,
  },
  perNight: {
    color: COLORS.silver,
    opacity: 0.6,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginLeft: 4,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  name: {
    color: COLORS.cream,
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 12,
  },
  status: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  available: {
    backgroundColor: 'rgba(46, 125, 50, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(46, 125, 50, 0.3)',
  },
  unavailable: {
    backgroundColor: 'rgba(211, 47, 47, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(211, 47, 47, 0.3)',
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  description: {
    color: COLORS.silver,
    opacity: 0.6,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  services: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  serviceTag: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  serviceText: {
    color: COLORS.silver,
    opacity: 0.6,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  noServices: {
    color: COLORS.silver,
    opacity: 0.3,
    fontSize: 10,
    fontStyle: 'italic',
  },
});

export { RoomCard };
