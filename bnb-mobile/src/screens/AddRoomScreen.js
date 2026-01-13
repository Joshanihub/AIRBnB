import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Camera, MapPin, UploadCloud, X } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';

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
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title} accessibilityRole="header">Add Your Property</Text>
          <Text style={styles.subtitle}>List your space and start earning</Text>
        </View>

        {/* Image Picker */}
        <View style={styles.section}>
          <Text style={styles.label}>Property Photos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.imageScroll}>
            <TouchableOpacity 
              style={styles.addImgBtn} 
              onPress={pickImage}
              accessibilityLabel="Add photos from gallery"
              accessibilityRole="button"
            >
              <Camera color={COLORS.accent} size={30} />
              <Text style={styles.addImgText}>Add Photo</Text>
            </TouchableOpacity>
            
            {images.map((uri, index) => (
              <View key={index} style={styles.imgWrapper}>
                <Image source={{ uri }} style={styles.image} />
                <TouchableOpacity 
                  style={styles.removeBtn} 
                  onPress={() => removeImage(index)}
                  accessibilityLabel="Remove photo"
                >
                  <X color={COLORS.white} size={14} />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Details Form */}
        <View style={styles.form}>
          <AppInput 
            label="Property Title"
            placeholder="e.g. Modern Coastal Villa"
            value={form.name}
            onChangeText={(t) => setForm({...form, name: t})}
          />

          <AppInput 
            label="Description"
            placeholder="Tell guests what makes your place special..."
            multiline
            value={form.description}
            onChangeText={(t) => setForm({...form, description: t})}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 15 }}>
              <AppInput 
                label="Price / Night ($)"
                keyboardType="numeric"
                placeholder="0"
                value={form.price_per_night}
                onChangeText={(t) => setForm({...form, price_per_night: t})}
              />
            </View>
            <View style={{ flex: 1 }}>
              <AppInput 
                label="Capacity"
                keyboardType="numeric"
                placeholder="Guests"
                value={form.capacity}
                onChangeText={(t) => setForm({...form, capacity: t})}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location & Map</Text>
            <View style={styles.locationWrapper}>
              <View style={{ flex: 1 }}>
                <AppInput 
                  placeholder="Enter physical address"
                  value={form.address}
                  onChangeText={(t) => setForm({...form, address: t})}
                />
              </View>
              <TouchableOpacity 
                style={[styles.gpsBtn, form.latitude && styles.gpsBtnActive]}
                onPress={getCurrentLocation}
                disabled={loading}
                accessibilityLabel="Capture current GPS coordinates"
              >
                {loading ? (
                  <ActivityIndicator color={COLORS.accent} />
                ) : (
                  <MapPin color={form.latitude ? COLORS.cream : COLORS.silver} size={22} />
                )}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={styles.submitBtn}
            accessibilityRole="button"
            accessibilityLabel="Publish property to the platform"
          >
            <UploadCloud color={COLORS.cream} size={24} />
            <Text style={styles.submitText}>Publish Property</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { padding: 24, paddingTop: 60, paddingBottom: 100 },
  header: { marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  subtitle: { color: COLORS.silver, opacity: 0.6, fontSize: 16, marginTop: 4 },
  section: { marginBottom: 32 },
  label: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12, opacity: 0.4, marginLeft: 4 },
  imageScroll: { flexDirection: 'row' },
  addImgBtn: { width: 100, height: 100, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.accent + '40', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  addImgText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', marginTop: 8 },
  imgWrapper: { position: 'relative', marginRight: 12 },
  image: { width: 100, height: 100, borderRadius: 20 },
  removeBtn: { position: 'absolute', top: -5, right: -5, backgroundColor: COLORS.accent, width: 22, height: 22, borderRadius: 11, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: COLORS.dark },
  form: { },
  row: { flexDirection: 'row' },
  locationWrapper: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  gpsBtn: { width: 56, height: 58, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  gpsBtnActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  submitBtn: { backgroundColor: COLORS.accent, height: 64, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 20, shadowColor: COLORS.accent, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 },
  submitText: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' }
});
