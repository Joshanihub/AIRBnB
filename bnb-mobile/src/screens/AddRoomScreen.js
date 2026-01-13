import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Camera, MapPin, UploadCloud, X, Plus } from 'lucide-react-native';
import { COLORS } from '../theme/colors';

export default function AddRoomScreen() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price_per_night: '',
    capacity: '',
    address: '',
    latitude: null,
    longitude: null
  });

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImages([...images, ...result.assets.map(a => a.uri)]);
    }
  };

  const getCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location access is required to pin your BnB.');
      return;
    }

    setLoading(true);
    let location = await Location.getCurrentPositionAsync({});
    setForm({
      ...form,
      latitude: location.coords.latitude,
      longitude: location.coords.longitude
    });
    setLoading(false);
    Alert.alert('Location Pinned', 'Coordinates captured successfully!');
  };

  const removeImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Add Your Property</Text>
          <p style={styles.subtitle}>List your space and start earning</p>
        </View>

        {/* Image Picker */}
        <View style={styles.section}>
          <Text style={styles.label}>Property Photos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
            <TouchableOpacity style={styles.addImgBtn} onClick={pickImage}>
              <Camera color={COLORS.accent} size={30} />
              <Text style={styles.addImgText}>Add Photo</Text>
            </TouchableOpacity>
            
            {images.map((uri, index) => (
              <View key={index} style={styles.imgWrapper}>
                <Image source={{ uri }} style={styles.image} />
                <TouchableOpacity 
                  style={styles.removeBtn} 
                  onClick={() => removeImage(index)}
                >
                  <X color={COLORS.white} size={14} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Details Form */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Title</Text>
            <TextInput 
              style={styles.input}
              placeholder="e.g. Modern Coastal Villa"
              placeholderTextColor={COLORS.silver + '50'}
              value={form.name}
              onChangeText={(t) => setForm({...form, name: t})}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Description</Text>
            <TextInput 
              style={[styles.input, styles.textArea]}
              placeholder="Tell guests what makes your place special..."
              placeholderTextColor={COLORS.silver + '50'}
              multiline
              numberOfLines={4}
              value={form.description}
              onChangeText={(t) => setForm({...form, description: t})}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
              <Text style={styles.label}>Price / Night ($)</Text>
              <TextInput 
                style={styles.input}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={COLORS.silver + '50'}
                value={form.price_per_night}
                onChangeText={(t) => setForm({...form, price_per_night: t})}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1 }]}>
              <Text style={styles.label}>Capacity</Text>
              <TextInput 
                style={styles.input}
                keyboardType="numeric"
                placeholder="Guests"
                placeholderTextColor={COLORS.silver + '50'}
                value={form.capacity}
                onChangeText={(t) => setForm({...form, capacity: t})}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location Address</Text>
            <View style={styles.locationWrapper}>
              <TextInput 
                style={[styles.input, { flex: 1 }]}
                placeholder="Enter physical address"
                placeholderTextColor={COLORS.silver + '50'}
                value={form.address}
                onChangeText={(t) => setForm({...form, address: t})}
              />
              <TouchableOpacity 
                style={styles.gpsBtn}
                onClick={getCurrentLocation}
                disabled={loading}
              >
                {loading ? <ActivityIndicator color={COLORS.accent} /> : <MapPin color={form.latitude ? COLORS.accent : COLORS.silver} size={20} />}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.submitBtn}>
            <UploadCloud color={COLORS.cream} size={24} />
            <Text style={styles.submitText}>Publish Property</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { padding: 24, paddingTop: 60 },
  header: { marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', tracking: -1 },
  subtitle: { color: COLORS.silver, opacity: 0.6, fontSize: 16, marginTop: 4 },
  section: { marginBottom: 32 },
  label: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', tracking: 1, marginBottom: 12, opacity: 0.5 },
  imageScroll: { flexDirection: 'row' },
  addImgBtn: { width: 100, height: 100, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.accent + '50', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  addImgText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', marginTop: 8 },
  imgWrapper: { position: 'relative', marginRight: 12 },
  image: { width: 100, height: 100, borderRadius: 20 },
  removeBtn: { position: 'absolute', top: -5, right: -5, backgroundColor: COLORS.accent, width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.dark },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, color: COLORS.cream, fontSize: 16, borderWeight: 1, borderColor: 'rgba(255,255,255,0.1)' },
  textArea: { height: 120, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  locationWrapper: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  gpsBtn: { width: 56, height: 56, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWeight: 1, borderColor: 'rgba(255,255,255,0.1)' },
  submitBtn: { backgroundColor: COLORS.accent, height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 20, shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  submitText: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' }
});
