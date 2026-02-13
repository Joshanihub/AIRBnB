import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  ActivityIndicator,
  Platform
} from 'react-native';
import {
  ArrowLeft, Star, Clock, MapPin,
  Share2, Heart, ShieldCheck, Zap,
  Users, Calendar, ChevronRight
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { experienceService } from '../services/experienceService';

const { width, height } = Dimensions.get('window');

export default function ExperienceDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const [experience, setExperience] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [expRes, allRes] = await Promise.all([
        experienceService.getById(id),
        experienceService.getAll()
      ]);
      setExperience(expRes.data);
      // Filter recommendations by category
      setRecommendations(allRes.data.filter(e => {
        return e.category === expRes.data.category && e.id !== id;
      }).slice(0, 3));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.accent} size="large" />
      </View>
    );
  }

  if (!experience) return null;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: experience.images?.[0] || 'https://images.unsplash.com/photo-1516422317184-268504999c4d' }}
            style={styles.image}
          />
          <View style={styles.overlay} />

          <SafeAreaView style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.iconBtn}
            >
              <ArrowLeft color={COLORS.cream} size={20} />
            </TouchableOpacity>
            <View style={styles.row}>
              <TouchableOpacity style={styles.iconBtn}>
                <Share2 color={COLORS.cream} size={20} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn}>
                <Heart color={COLORS.cream} size={20} />
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          <View style={styles.heroContent}>
            <View style={styles.adminBadge}>
              <Text style={styles.adminBadgeText}>Admin Featured {experience.category}</Text>
            </View>
            <Text style={styles.title}>{experience.name}</Text>
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Star color={COLORS.accent} size={14} fill={COLORS.accent} />
                <Text style={styles.metaText}>4.9 (Verified)</Text>
              </View>
              <View style={styles.metaItem}>
                <Clock color={COLORS.accent} size={14} />
                <Text style={styles.metaText}>{experience.duration}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Details Content */}
        <View style={styles.detailsContainer}>
          <Text style={styles.sectionTitle}>About this experience</Text>
          <Text style={styles.description}>
            {experience.description || "Experience the breathtaking beauty and rich culture of this unique destination. Our expert-led tours ensure an unforgettable adventure into the heart of the wild."}
          </Text>

          <View style={styles.featureGrid}>
            {[
              { label: 'Safety First', icon: <ShieldCheck color={COLORS.accent} size={24} /> },
              { label: 'Instant Book', icon: <Zap color={COLORS.accent} size={24} /> },
              { label: 'Private', icon: <Users color={COLORS.accent} size={24} /> },
              { label: 'Flexible', icon: <Calendar color={COLORS.accent} size={24} /> },
            ].map((item, i) => (
              <View key={i} style={styles.featureItem}>
                <View style={styles.featureIcon}>{item.icon}</View>
                <Text style={styles.featureLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <View style={styles.recsSection}>
              <Text style={styles.sectionTitle}>More Recommended {experience.category}s</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.recsScroll}>
                {recommendations.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.recCard}
                    onPress={() => navigation.push('ExperienceDetails', { id: item.id })}
                  >
                    <Image source={{ uri: item.images?.[0] }} style={styles.recImage} />
                    <Text style={styles.recName} numberOfLines={1}>{item.name}</Text>
                    <Text style={styles.recPrice}>From ${item.price}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.priceLabel}>Price per person</Text>
          <Text style={styles.price}>${experience.price}</Text>
        </View>
        <TouchableOpacity style={styles.bookBtn}>
          <Text style={styles.bookBtnText}>Confirm</Text>
          <ChevronRight color={COLORS.cream} size={20} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  imageContainer: { height: height * 0.6, width: '100%' },
  image: { width: '100%', height: '100%' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)' },
  headerActions: { position: 'absolute', top: 0, left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between', zIndex: 10 },
  row: { flexDirection: 'row', gap: 12 },
  iconBtn: { width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  heroContent: { position: 'absolute', bottom: 40, left: 24, right: 24 },
  adminBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginBottom: 12 },
  adminBadgeText: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  title: { color: COLORS.cream, fontSize: 36, fontWeight: 'bold', lineHeight: 42, marginBottom: 16 },
  metaRow: { flexDirection: 'row', gap: 20 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  detailsContainer: { padding: 24, paddingBottom: 120 },
  sectionTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  description: { color: COLORS.silver, fontSize: 16, lineHeight: 24, opacity: 0.7, marginBottom: 32 },
  featureGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 40 },
  featureItem: { width: (width - 60) / 2, backgroundColor: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 24, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  featureIcon: { marginBottom: 8 },
  featureLabel: { color: COLORS.cream, fontSize: 12, fontWeight: 'bold' },
  recsSection: { marginTop: 20 },
  recsScroll: { marginTop: 16 },
  recCard: { width: 200, marginRight: 16 },
  recImage: { width: 200, height: 130, borderRadius: 20, marginBottom: 10 },
  recName: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  recPrice: { color: COLORS.accent, fontSize: 12, fontWeight: 'bold', marginTop: 4 },
  bottomBar: { position: 'absolute', bottom: 0, width: '100%', backgroundColor: COLORS.dark, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)' },
  priceLabel: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  price: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  bookBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 8 },
  bookBtnText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 }
});
