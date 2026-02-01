import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Platform,
  Linking,
  Share,
  Alert
} from 'react-native';
import { 
  ArrowLeft, Star, MapPin,
  Wifi, Wind, ShieldCheck,
  Navigation, Share2, Heart,
  Leaf, Lock, MessageCircle, Zap, Thermometer, Lightbulb, ChevronRight, Award, Clock, Ban, ArrowRight, CheckCircle2
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import * as Location from 'expo-location';
import axios from 'axios';
import { API_URL } from '../config/api';
import { useAuth } from '../hooks/useAuth';

const { width } = Dimensions.get('window');

export default function RoomDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const { token, user } = useAuth();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    fetchRoomDetails();
  }, [id]);

  const fetchRoomDetails = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/rooms/${id}`);
      setRoom(res.data);

      // Check if saved
      if (token) {
        const savedRes = await axios.get(`${API_URL}/rooms/saved`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const isSaved = savedRes.data.some(r => r.id === parseInt(id));
        setIsFavorite(isSaved);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async () => {
    if (!token) {
      navigation.navigate('Login');
      return;
    }
    try {
      const res = await axios.post(`${API_URL}/rooms/${id}/save`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setIsFavorite(res.data.saved);
    } catch (err) {
      console.error(err);
    }
  };

  const handleShare = async () => {
    try {
      const shareUrl = `https://air-bnb.com/rooms/${room.id}`;
      await Share.share({
        title: room.name,
        message: `Check out this amazing stay: ${room.name}\n${shareUrl}`,
        url: shareUrl
      });
    } catch (error) {
      console.error(error.message);
    }
  };

  if (loading) return (
    <View style={styles.center}>
      <ActivityIndicator color={COLORS.accent} size="large" />
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Gallery Section */}
        <View style={styles.gallery}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={(e) => {
              const x = e.nativeEvent.contentOffset.x;
              setActiveImage(Math.round(x / width));
            }}
          >
            {room.images?.map((img, i) => (
              <Image key={i} source={{ uri: img.image_url }} style={styles.mainImage} />
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ArrowLeft color={COLORS.cream} size={20} />
          </TouchableOpacity>

          <View style={styles.topActions}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleToggleSave}>
              <Heart color={isFavorite ? '#ef4444' : COLORS.cream} size={20} fill={isFavorite ? '#ef4444' : 'transparent'} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleShare}>
              <Share2 color={COLORS.cream} size={20} />
            </TouchableOpacity>
          </View>

          {room.isGuestFavorite && (
            <View style={styles.floatingBadges}>
               <View style={styles.fBadge}>
                  <Award color={COLORS.cream} size={14} />
                  <Text style={styles.fBadgeText}>Guest Favorite</Text>
               </View>
            </View>
          )}

          <View style={styles.imageIndicator}>
            {room.images?.map((_, i) => (
              <View key={i} style={[styles.dot, activeImage === i && styles.activeDot]} />
            ))}
          </View>
        </View>

        <View style={styles.content}>
          {/* Header Info */}
          <View style={styles.headerInfo}>
            <Text style={styles.roomName}>{room.name}</Text>
            <View style={styles.statsRow}>
              <View style={styles.ratingBox}>
                <Star color={COLORS.accent} size={14} fill={COLORS.accent} />
                <Text style={styles.ratingText}>{room.avgRating?.toFixed(1) || 'N/A'}</Text>
              </View>
              <Text style={styles.dotSeparator}>•</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Reviews', { roomId: room.id })}>
                <Text style={styles.reviewLink}>{room.reviews?.length || 0} reviews</Text>
              </TouchableOpacity>
              <Text style={styles.dotSeparator}>•</Text>
              <Text style={styles.locationText}>{room.address}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Quick Stats */}
          <View style={styles.quickStats}>
            <View style={styles.qStatItem}>
              <Users color={COLORS.accent} size={20} />
              <Text style={styles.qStatText}>{room.capacity} guests</Text>
            </View>
            <View style={styles.qStatItem}>
              <Award color={COLORS.accent} size={20} />
              <Text style={styles.qStatText}>{room.bedrooms} bedrooms</Text>
            </View>
            <View style={styles.qStatItem}>
              <Zap color={COLORS.accent} size={20} />
              <Text style={styles.qStatText}>{room.beds} beds</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Highlights */}
          <View style={styles.highlights}>
            <View style={styles.highlightItem}>
              <Award color={COLORS.cream} size={24} />
              <View style={styles.hTextCol}>
                <Text style={styles.hTitle}>Superhost status</Text>
                <Text style={styles.hDesc}>Experienced host with exceptional hospitality records.</Text>
              </View>
            </View>
            {room.self_check_in && (
              <View style={styles.highlightItem}>
                <Lock color={COLORS.cream} size={24} />
                <View style={styles.hTextCol}>
                  <Text style={styles.hTitle}>Self check-in</Text>
                  <Text style={styles.hDesc}>Access via smart lock at your convenience.</Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About this space</Text>
            <Text style={styles.description} numberOfLines={5}>
              {room.about_space || room.description}
            </Text>
            <TouchableOpacity>
              <Text style={styles.readMore}>Read more</Text>
            </TouchableOpacity>
          </View>

          {/* House Rules */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>House rules</Text>
            <View style={styles.rulesList}>
              {room.house_rules?.positive?.map((rule, i) => (
                <View key={i} style={styles.ruleItem}>
                  <Clock color={COLORS.silver} size={16} opacity={0.5} />
                  <Text style={styles.ruleText}>{rule}</Text>
                </View>
              ))}
              {room.house_rules?.negative?.map((rule, i) => (
                <View key={i} style={styles.ruleItem}>
                  <Ban color="#ef4444" size={16} />
                  <Text style={[styles.ruleText, {color: '#ef4444'}]}>{rule}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Host Chat Button */}
          <TouchableOpacity
            style={styles.chatHostBtn}
            onPress={() => navigation.navigate('Chat', { receiverId: room.owner_id })}
          >
            <View style={styles.hostAvatarCol}>
               <Image source={{ uri: `https://ui-avatars.com/api/?name=${room.owner?.name}&background=EB5E28&color=fff` }} style={styles.hostAvatar} />
               <View style={styles.onlineDot} />
            </View>
            <View style={styles.hostInfoCol}>
               <Text style={styles.hostName}>Hosted by {room.owner?.business_name || room.owner?.name}</Text>
               <Text style={styles.hostResponse}>Response time: within an hour</Text>
            </View>
            <MessageCircle color={COLORS.accent} size={24} />
          </TouchableOpacity>

        </View>
      </ScrollView>

      {/* Booking Bar */}
      <View style={styles.bottomBar}>
        <View>
          <Text style={styles.price}>${room.price_per_night}</Text>
          <Text style={styles.priceLabel}>total per night</Text>
        </View>
        <TouchableOpacity
          style={styles.reserveBtn}
          onPress={() => navigation.navigate('Checkout', { id: room.id })}
        >
          <Text style={styles.reserveText}>Reserve</Text>
          <ArrowRight color={COLORS.cream} size={18} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  gallery: { height: 350, width: width },
  mainImage: { width: width, height: '100%' },
  backBtn: { position: 'absolute', top: 50, left: 20, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  topActions: { position: 'absolute', top: 50, right: 20, flexDirection: 'row', gap: 12 },
  actionBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  floatingBadges: { position: 'absolute', bottom: 20, left: 20 },
  fBadge: { backgroundColor: COLORS.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, flexDirection: 'row', alignItems: 'center', gap: 6 },
  fBadgeText: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  imageIndicator: { position: 'absolute', bottom: 20, width: '100%', flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  activeDot: { width: 12, backgroundColor: COLORS.cream },
  content: { padding: 24 },
  headerInfo: { marginBottom: 24 },
  roomName: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold', marginBottom: 12 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  dotSeparator: { color: COLORS.silver, opacity: 0.3 },
  reviewLink: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold', textDecorationLine: 'underline' },
  locationText: { color: COLORS.silver, fontSize: 14, opacity: 0.6 },
  divider: { hieght: 1, backgroundColor: 'rgba(255,255,255,0.05)', height: 1, marginVertical: 24 },
  quickStats: { flexDirection: 'row', justifyContent: 'space-between' },
  qStatItem: { alignItems: 'center', gap: 8 },
  qStatText: { color: COLORS.silver, fontSize: 12, fontWeight: 'medium', opacity: 0.6 },
  highlights: { gap: 24 },
  highlightItem: { flexDirection: 'row', gap: 16 },
  hTextCol: { flex: 1 },
  hTitle: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  hDesc: { color: COLORS.silver, fontSize: 13, opacity: 0.4, marginTop: 2 },
  section: { marginBottom: 32 },
  sectionTitle: { color: COLORS.cream, fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  description: { color: COLORS.silver, fontSize: 16, lineHeight: 24, opacity: 0.6 },
  readMore: { color: COLORS.cream, fontWeight: 'bold', textDecorationLine: 'underline', marginTop: 12 },
  rulesList: { gap: 16 },
  ruleItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ruleText: { color: COLORS.silver, fontSize: 14, opacity: 0.6 },
  chatHostBtn: { backgroundColor: 'rgba(255,255,255,0.03)', padding: 20, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  hostAvatarCol: { position: 'relative' },
  hostAvatar: { width: 50, height: 50, borderRadius: 25 },
  onlineDot: { position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#22c55e', borderWide: 2, borderColor: COLORS.dark, borderWidth: 2 },
  hostInfoCol: { flex: 1 },
  hostName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  hostResponse: { color: COLORS.silver, fontSize: 12, opacity: 0.4, marginTop: 2 },
  bottomBar: { position: 'absolute', bottom: 0, width: width, padding: 24, paddingBottom: Platform.OS === 'ios' ? 40 : 24, backgroundColor: COLORS.dark, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.05)', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  priceLabel: { color: COLORS.silver, opacity: 0.4, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' },
  reserveBtn: { backgroundColor: COLORS.accent, paddingHorizontal: 32, paddingVertical: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 12 },
  reserveText: { color: COLORS.cream, fontWeight: 'bold', fontSize: 16 }
});
