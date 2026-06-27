import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Link } from 'expo-router';

export default function ExploreScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find your next stay in Kenya</Text>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categories}>
        {['Studios', 'Apartments', 'Villas', 'Safari'].map((cat) => (
          <View key={cat} style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{cat}</Text>
          </View>
        ))}
      </ScrollView>

      <ScrollView showsVerticalScrollIndicator={false}>
        {[1, 2, 3].map((item) => (
          <Link key={item} href={`/rooms/${item}`} style={styles.card}>
            <View style={styles.imagePlaceholder} />
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>Cozy Studio</Text>
              <Text style={styles.cardLocation}>Kilimani, Nairobi</Text>
              <Text style={styles.cardPrice}>KES 3,500 / night</Text>
            </View>
          </Link>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 20 },
  categories: { flexDirection: 'row', marginBottom: 20, maxHeight: 40 },
  categoryBadge: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#FFFFFF', borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: '#E5E7EB' },
  categoryText: { color: '#6B7280', fontWeight: '500' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  imagePlaceholder: { height: 200, backgroundColor: '#E5E7EB' },
  cardContent: { padding: 16 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1A1A2E', marginBottom: 4 },
  cardLocation: { fontSize: 14, color: '#6B7280', marginBottom: 8 },
  cardPrice: { fontSize: 16, fontWeight: 'bold', color: '#1A1A2E' }
});
