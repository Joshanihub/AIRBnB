import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Platform
} from 'react-native';
import {
  Plus,
  Settings2,
  Trash2,
  Edit3,
  Building2,
  Compass,
  ChevronRight,
  Eye,
  EyeOff
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function AdminAssetsScreen({ navigation }) {
  const { token } = useAuth();
  const [mode, setViewMode] = useState('stays'); // 'stays' or 'experiences'
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAssets = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = mode === 'stays' ? '/rooms' : '/experiences';
      const res = await axios.get(`${API_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAssets(res.data);
    } catch (err) {
      Alert.alert("Sync Error", "Failed to load assets.");
    } finally {
      setLoading(false);
    }
  }, [token, mode]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  const handleDelete = (id) => {
    Alert.alert(
      "Confirm Deletion",
      `Are you sure you want to deactivate this ${mode === 'stays' ? 'stay' : 'experience'}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Deactivate",
          style: "destructive",
          onPress: async () => {
            try {
              const endpoint = mode === 'stays' ? `/rooms/${id}` : `/experiences/${id}`;
              await axios.delete(`${API_URL}${endpoint}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              fetchAssets();
            } catch (e) {
              Alert.alert("Error", "Action failed.");
            }
          }
        }
      ]
    );
  };

  const AssetCard = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.images?.[0] }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.price}>${item.price_per_night || item.price} / {mode === 'stays' ? 'night' : 'session'}</Text>
        <View style={styles.statusRow}>
          <View style={[styles.badge, item.is_active ? styles.activeBadge : styles.inactiveBadge]}>
            <Text style={styles.badgeText}>{item.is_active ? 'Active' : 'Hidden'}</Text>
          </View>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert("Edit", "Redirecting to Edit Flow...")}>
          <Edit3 color={COLORS.silver} size={18} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, {backgroundColor: 'rgba(248, 113, 113, 0.1)'}]} onPress={() => handleDelete(item.id)}>
          <Trash2 color="#f87171" size={18} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Asset Manager</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('Host')}>
          <Plus color={COLORS.cream} size={24} />
        </TouchableOpacity>
      </View>

      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, mode === 'stays' && styles.activeTab]}
          onPress={() => setViewMode('stays')}
        >
          <Building2 color={mode === 'stays' ? COLORS.cream : COLORS.silver} size={18} />
          <Text style={[styles.tabLabel, mode === 'stays' && styles.activeLabel]}>Stays</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, mode === 'experiences' && styles.activeTab]}
          onPress={() => setViewMode('experiences')}
        >
          <Compass color={mode === 'experiences' ? COLORS.cream : COLORS.silver} size={18} />
          <Text style={[styles.tabLabel, mode === 'experiences' && styles.activeLabel]}>Adventures</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : (
        <FlatList
          data={assets}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <AssetCard item={item} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Settings2 color={COLORS.silver} size={40} opacity={0.1} />
              <Text style={styles.emptyText}>No assets found in this category</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  addBtn: { width: 50, height: 50, borderRadius: 18, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center' },
  tabRow: { flexDirection: 'row', marginHorizontal: 24, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 4, marginBottom: 24 },
  tab: { flex: 1, height: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12 },
  activeTab: { backgroundColor: COLORS.glass },
  tabLabel: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  activeLabel: { color: COLORS.cream },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  card: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  image: { width: 70, height: 70, borderRadius: 16, marginRight: 16 },
  info: { flex: 1 },
  name: { color: COLORS.cream, fontSize: 15, fontWeight: 'bold' },
  price: { color: COLORS.silver, fontSize: 12, opacity: 0.5, marginTop: 2 },
  statusRow: { marginTop: 6 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  activeBadge: { backgroundColor: 'rgba(74, 222, 128, 0.1)' },
  inactiveBadge: { backgroundColor: 'rgba(248, 113, 113, 0.1)' },
  badgeText: { fontSize: 10, fontWeight: 'bold', color: COLORS.silver },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, marginTop: 100, alignItems: 'center', gap: 16 },
  emptyText: { color: COLORS.silver, opacity: 0.4, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 }
});
