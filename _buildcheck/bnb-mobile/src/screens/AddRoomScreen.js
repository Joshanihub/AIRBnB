import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  Switch
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Save, Building2, DollarSign, Users, Bed, Bath } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { roomsAPI } from '../services/api';

export default function AddRoomScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { token } = useAuth();

  // Extract roomId from route params, if it exists
  const roomId = route.params?.roomId || null;

  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price_per_night: '',
    capacity: '2',
    bedrooms: '1',
    beds: '1',
    baths: '1',
    is_published: true,
  });

  useEffect(() => {
    if (roomId) {
      const fetchRoomData = async () => {
        setIsFetching(true);
        try {
          const res = await roomsAPI.getById(roomId, token);
          const room = res.data;
          // Format numbers back to strings for TextInput
          setFormData({
            name: room.name || '',
            description: room.description || '',
            price_per_night: String(room.price_per_night || ''),
            capacity: String(room.capacity || '2'),
            bedrooms: String(room.bedrooms || '1'),
            beds: String(room.beds || '1'),
            baths: String(room.baths || '1'),
            is_published: room.is_published || false,
          });
        } catch (error) {
          Alert.alert('Error', 'Failed to fetch property details.');
          navigation.goBack();
        } finally {
          setIsFetching(false);
        }
      };
      fetchRoomData();
    }
  }, [roomId, token, navigation]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Convert numeric fields from string to number
      const payload = {
        ...formData,
        price_per_night: parseInt(formData.price_per_night, 10),
        capacity: parseInt(formData.capacity, 10),
        bedrooms: parseInt(formData.bedrooms, 10),
        beds: parseInt(formData.beds, 10),
        baths: parseInt(formData.baths, 10),
      };

      if (roomId) {
        // Update existing room
        await roomsAPI.update(roomId, payload, token);
        Alert.alert('Success', 'Property updated successfully!');
      } else {
        // Create new room
        await roomsAPI.create(payload, token);
        Alert.alert('Success', 'Property created successfully!');
      }
      navigation.goBack();
    } catch (error) {
      console.error('Submission error:', error.response?.data || error);
      Alert.alert('Error', `Failed to ${roomId ? 'update' : 'create'} property. Please check your inputs.`);
    } finally {
      setLoading(false);
    }
  };

  if (isFetching) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading Property...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Building2 color={COLORS.accent} size={40} />
          <Text style={styles.title}>{roomId ? 'Edit Property' : 'Add a New Property'}</Text>
          <Text style={styles.subtitle}>Fill out the details below to get your property listed.</Text>
        </View>

        <View style={styles.form}>
          <TextInput
            style={styles.input}
            placeholder="Property Name (e.g., Beachside Cottage)"
            placeholderTextColor={COLORS.silver}
            value={formData.name}
            onChangeText={(val) => handleInputChange('name', val)}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Description"
            placeholderTextColor={COLORS.silver}
            multiline
            numberOfLines={4}
            value={formData.description}
            onChangeText={(val) => handleInputChange('description', val)}
          />

          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <DollarSign color={COLORS.silver} size={18} style={styles.icon} />
              <TextInput
                style={styles.inputSmall}
                placeholder="Price/night"
                placeholderTextColor={COLORS.silver}
                keyboardType="numeric"
                value={formData.price_per_night}
                onChangeText={(val) => handleInputChange('price_per_night', val)}
              />
            </View>
            <View style={styles.inputGroup}>
              <Users color={COLORS.silver} size={18} style={styles.icon} />
              <TextInput
                style={styles.inputSmall}
                placeholder="Capacity"
                placeholderTextColor={COLORS.silver}
                keyboardType="numeric"
                value={formData.capacity}
                onChangeText={(val) => handleInputChange('capacity', val)}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.inputGroup}>
              <Bed color={COLORS.silver} size={18} style={styles.icon} />
              <TextInput
                style={styles.inputSmall}
                placeholder="Bedrooms"
                placeholderTextColor={COLORS.silver}
                keyboardType="numeric"
                value={formData.bedrooms}
                onChangeText={(val) => handleInputChange('bedrooms', val)}
              />
            </View>
            <View style={styles.inputGroup}>
              <Bath color={COLORS.silver} size={18} style={styles.icon} />
              <TextInput
                style={styles.inputSmall}
                placeholder="Baths"
                placeholderTextColor={COLORS.silver}
                keyboardType="numeric"
                value={formData.baths}
                onChangeText={(val) => handleInputChange('baths', val)}
              />
            </View>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Publish this property immediately?</Text>
            <Switch
              trackColor={{ false: '#767577', true: COLORS.accent }}
              thumbColor={formData.is_published ? '#f4f3f4' : '#f4f3f4'}
              ios_backgroundColor="#3e3e3e"
              onValueChange={(val) => handleInputChange('is_published', val)}
              value={formData.is_published}
            />
          </View>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.btn} onPress={handleSubmit} disabled={loading}>
        {loading ? (
          <ActivityIndicator color={COLORS.cream} />
        ) : (
          <>
            <Save color={COLORS.cream} size={20} />
            <Text style={styles.btnText}>{roomId ? 'Update Property' : 'Create Property'}</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { paddingBottom: 120 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  loadingText: { color: COLORS.silver, marginTop: 10 },
  header: { paddingTop: Platform.OS === 'ios' ? 80 : 60, paddingHorizontal: 24, alignItems: 'center', marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', marginTop: 16 },
  subtitle: { color: COLORS.silver, fontSize: 16, textAlign: 'center', marginTop: 8 },
  form: { paddingHorizontal: 24 },
  input: {
    backgroundColor: COLORS.glass,
    color: COLORS.cream,
    height: 55,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  textArea: { height: 120, textAlignVertical: 'top', paddingTop: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    width: '48%',
  },
  icon: { marginHorizontal: 12 },
  inputSmall: {
    flex: 1,
    color: COLORS.cream,
    height: 55,
    fontSize: 16,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20
  },
  switchLabel: { color: COLORS.cream, fontSize: 16 },
  btn: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 40 : 20,
    left: 24,
    right: 24,
    backgroundColor: COLORS.accent,
    height: 64,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  btnText: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
});
