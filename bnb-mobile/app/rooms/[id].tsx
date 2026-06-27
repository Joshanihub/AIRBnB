import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function RoomDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScrollView>
        <View style={styles.imagePlaceholder}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.content}>
          <Text style={styles.title}>Cozy Studio {id}</Text>
          <Text style={styles.location}>Kilimani, Nairobi</Text>
          <Text style={styles.description}>Beautiful space in the heart of the city.</Text>
        </View>
      </ScrollView>
      
      <View style={styles.footer}>
        <View>
          <Text style={styles.price}>KES 3,500</Text>
          <Text style={styles.night}>night</Text>
        </View>
        <TouchableOpacity style={styles.bookButton}>
          <Text style={styles.bookButtonText}>Reserve</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  imagePlaceholder: { height: 300, backgroundColor: '#E5E7EB', position: 'relative' },
  backButton: { position: 'absolute', top: 50, left: 20, backgroundColor: 'white', width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  backButtonText: { fontSize: 24, fontWeight: 'bold' },
  content: { padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 8 },
  location: { fontSize: 16, color: '#6B7280', marginBottom: 16 },
  description: { fontSize: 16, color: '#4B5563', lineHeight: 24 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderTopWidth: 1, borderTopColor: '#E5E7EB', backgroundColor: 'white' },
  price: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E' },
  night: { fontSize: 14, color: '#6B7280' },
  bookButton: { backgroundColor: '#FF5A1F', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  bookButtonText: { color: 'white', fontSize: 16, fontWeight: 'bold' }
});
