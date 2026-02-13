import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView
} from 'react-native';
import {
  Plus,
  Settings2,
  Trash2,
  Edit3,
  Building2,
  Compass,
  Users,
  DollarSign,
  Hotel
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { roomsAPI, experiencesAPI, adminAPI } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';

// Host-specific View
const HostDashboard = ({ navigation }) => {
  const { token, user } = useAuth();
  const [mode, setViewMode] = useState('stays');
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAssets = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = { ownerId: user.id };
      const res = mode === 'stays' ? await roomsAPI.getAll(params) : await experiencesAPI.getAll(params);
      setAssets(res.data || []);
    } catch (err) {
      Alert.alert("Sync Error", "Failed to load your assets.");
    } finally {
      setLoading(false);
    }
  }, [mode, token, user]);

  useFocusEffect(useCallback(() => { fetchAssets(); }, [fetchAssets]));

  const handleEdit = (item) => navigation.navigate('AddRoom', { roomId: item.id });
  const handleDelete = (id) => {
    Alert.alert("Confirm Deletion", "This action is not reversible.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        try {
          await roomsAPI.delete(id, token);
          fetchAssets();
        } catch (e) {
          Alert.alert("Error", "Action failed.");
        }
      }}
    ]);
  };

  const AssetCard = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.images?.[0]?.image_url || 'https://via.placeholder.com/150' }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.price}>${item.price_per_night || item.price} / night</Text>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => handleEdit(item)}><Edit3 color={COLORS.silver} size={18} /></TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, {backgroundColor: 'rgba(248, 113, 113, 0.1)'}]} onPress={() => handleDelete(item.id)}><Trash2 color="#f87171" size={18} /></TouchableOpacity>
      </View>
    </View>
  );

  return (
    <>
      <View style={styles.header}>
        <Text style={styles.title}>My Assets</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => navigation.navigate('AddRoom', { roomId: null })}><Plus color={COLORS.cream} size={24} /></TouchableOpacity>
      </View>
      {loading ? <ActivityIndicator style={styles.center} color={COLORS.accent} size="large" /> : (
        <FlatList
          data={assets}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <AssetCard item={item} />}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyText}>No assets yet.</Text></View>}
        />
      )}
    </>
  );
};

// SuperAdmin-specific View
const SuperAdminDashboard = () => {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await adminAPI.getOverview(token);
      setStats(res.data.totals);
    } catch (err) {
      Alert.alert("Sync Error", "Failed to load platform overview.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useFocusEffect(useCallback(() => { fetchOverview(); }, [fetchOverview]));

  const StatCard = ({ icon, label, value }) => (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>{icon}</View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  return (
    <>
      <View style={styles.header}>
        <Text style={styles.title}>Overview</Text>
      </View>
      {loading || !stats ? <ActivityIndicator style={styles.center} color={COLORS.accent} size="large" /> : (
        <ScrollView contentContainerStyle={styles.list}>
          <View style={styles.statRow}>
            <StatCard icon={<Users color={COLORS.accent} size={24} />} label="Total Clients" value={stats.totalUsers} />
            <StatCard icon={<Building2 color={COLORS.accent} size={24} />} label="Total Hosts" value={stats.totalHosts} />
          </View>
          <View style={styles.statRow}>
            <StatCard icon={<Hotel color={COLORS.accent} size={24} />} label="Listed Properties" value={stats.totalProperties} />
            <StatCard icon={<DollarSign color={COLORS.accent} size={24} />} label="Total Revenue" value={`$${(stats.totalRevenue / 100).toLocaleString()}`} />
          </View>
        </ScrollView>
      )}
    </>
  );
};

export default function AdminAssetsScreen({ navigation }) {
  const { isSuperAdmin } = useAuth();
  return (
    <View style={styles.container}>
      {isSuperAdmin ? <SuperAdminDashboard /> : <HostDashboard navigation={navigation} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  addBtn: { width: 50, height: 50, borderRadius: 18, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center' },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  card: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  image: { width: 70, height: 70, borderRadius: 16, marginRight: 16 },
  info: { flex: 1 },
  name: { color: COLORS.cream, fontSize: 15, fontWeight: 'bold' },
  price: { color: COLORS.silver, fontSize: 12, opacity: 0.5, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, marginTop: 100, alignItems: 'center', gap: 16 },
  emptyText: { color: COLORS.silver, opacity: 0.4 },
  // Admin Stat Styles
  statRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  statCard: { width: '48%', backgroundColor: COLORS.glass, borderRadius: 20, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: 'rgba(235, 94, 40, 0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statValue: { color: COLORS.cream, fontSize: 28, fontWeight: 'bold' },
  statLabel: { color: COLORS.silver, fontSize: 12, opacity: 0.6, marginTop: 4 }
});
