import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  FlatList,
  Dimensions,
  ImageBackground,
  Platform
} from 'react-native';
import { Compass, Search, Clock, Star, ArrowRight, X, Navigation2 } from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import axios from 'axios';
import { API_URL } from '../config/api';
import { categoryService } from '../services/categoryService';

const { width } = Dimensions.get('window');

export default function ExperiencesScreen({ navigation }) {
  const [experiences, setExperiences] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchExperiences = async (cat = activeCategory) => {
    setLoading(true);
    try {
      let url = `${API_URL}/experiences`;
      if (cat !== 'All') url += `?category=${cat}`;
      const response = await axios.get(url);
      setExperiences(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await categoryService.getAll();
        const categoryList = response.data.map(cat => cat.name);
        setCategories(['All', ...categoryList]);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setCategories(['All']);
      }
    };

    fetchCategories();
    fetchExperiences();
  }, [activeCategory]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Experiences</Text>
        <Text style={styles.subtitle}>Curated African Adventures</Text>

        <View style={styles.searchBar}>
          <Search color={COLORS.silver} size={18} opacity={0.5} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search safaris, activities..."
            placeholderTextColor={COLORS.silver + '40'}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={{ gap: 10 }}
        >
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() => setActiveCategory(cat)}
              style={[styles.categoryTab, activeCategory === cat && styles.categoryTabActive]}
            >
              <Text style={[styles.categoryTabText, activeCategory === cat && styles.activeText]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : (
        <FlatList
          data={experiences.filter(e => e.name.toLowerCase().includes(searchQuery.toLowerCase()))}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.card}
            >
              <ImageBackground
                source={{ uri: item.images?.[0] || 'https://images.unsplash.com/photo-1516422317184-268504999c4d' }}
                style={styles.cardImage}
                imageStyle={{ borderRadius: 32 }}
              >
                <View style={styles.cardOverlay}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.category}</Text>
                  </View>

                  <View style={styles.cardInfo}>
                    <View style={styles.ratingRow}>
                      <Star color={COLORS.accent} size={14} fill={COLORS.accent} />
                      <Text style={styles.ratingText}>4.9 <Text style={{opacity: 0.5}}>(120+)</Text></Text>
                    </View>
                    <Text style={styles.cardName}>{item.name}</Text>
                    <View style={styles.cardFooter}>
                      <View style={styles.durationRow}>
                        <Clock color={COLORS.silver} size={14} opacity={0.6} />
                        <Text style={styles.durationText}>{item.duration}</Text>
                      </View>
                      <Text style={styles.priceText}>${item.price}</Text>
                    </View>
                  </View>
                </View>
              </ImageBackground>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Compass color={COLORS.silver} size={40} opacity={0.1} />
              <Text style={styles.emptyText}>No experiences found</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 24, paddingBottom: 20 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', tracking: -1 },
  subtitle: { color: COLORS.silver, opacity: 0.4, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 20 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 14, gap: 12, marginBottom: 24 },
  searchInput: { flex: 1, color: COLORS.cream, fontSize: 14 },
  categoryScroll: { marginBottom: 10 },
  categoryTab: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  categoryTabActive: { backgroundColor: COLORS.accent + '20', borderColor: COLORS.accent },
  categoryTabText: { color: COLORS.silver, fontSize: 11, fontWeight: 'bold', textTransform: 'uppercase' },
  activeText: { color: COLORS.accent },
  list: { paddingHorizontal: 24, paddingBottom: 40 },
  card: { height: 420, marginBottom: 24, elevation: 10 },
  cardImage: { flex: 1, justifyContent: 'flex-end' },
  cardOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 32, padding: 24, justifyContent: 'space-between' },
  badge: { alignSelf: 'flex-start', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  badgeText: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  cardInfo: { gap: 8 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  ratingText: { color: COLORS.cream, fontSize: 12, fontWeight: 'bold' },
  cardName: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold', lineHeight: 28 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  durationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, opacity: 0.8 },
  durationText: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  priceText: { color: COLORS.cream, fontSize: 22, fontWeight: 'bold' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, marginTop: 100, alignItems: 'center', gap: 16 }
});
