import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert
} from 'react-native';
import {
  ShieldCheck,
  History,
  Smartphone,
  Lock,
  ChevronRight,
  ArrowLeft,
  LogOut,
  Fingerprint,
  RefreshCcw,
  Globe
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function SecurityCenterScreen({ navigation }) {
  const { user, token, logout } = useAuth();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/security/activity-logs`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLogs(Array.isArray(res.data?.activities) ? res.data.activities : []);
    } catch (err) {
      console.error(err);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleSignOutAll = () => {
    Alert.alert(
      "Secure Sign Out",
      "This will end all your active sessions on all devices. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Sign Out All", style: "destructive", onPress: () => { logout(); navigation.replace('Login'); } }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft color={COLORS.cream} size={20} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <View style={styles.badge}>
              <ShieldCheck color={COLORS.accent} size={14} />
              <Text style={styles.badgeText}>Account Integrity</Text>
            </View>
            <Text style={styles.title}>Security Center</Text>
          </View>
        </View>

        {/* Health Badges */}
        <View style={styles.badgeRow}>
          <View style={styles.healthCard}>
            <Fingerprint color="#4ade80" size={24} />
            <Text style={styles.healthLabel}>Biometrics</Text>
            <Text style={styles.healthStatus}>Active</Text>
          </View>
          <View style={styles.healthCard}>
            <Smartphone color={COLORS.accent} size={24} />
            <Text style={styles.healthLabel}>2FA SMS</Text>
            <Text style={styles.healthStatus}>Enabled</Text>
          </View>
          <View style={styles.healthCard}>
            <RefreshCcw color="#3b82f6" size={24} />
            <Text style={styles.healthLabel}>Password</Text>
            <Text style={styles.healthStatus}>Secure</Text>
          </View>
        </View>

        {/* Activity Section */}
        <View style={styles.glassPanel}>
          <View style={styles.sectionHeader}>
            <History color={COLORS.accent} size={20} />
            <Text style={styles.sectionTitle}>Recent Activity</Text>
          </View>

          {loading ? (
            <ActivityIndicator color={COLORS.accent} style={{ marginVertical: 40 }} />
          ) : logs.length === 0 ? (
            <Text style={styles.emptyText}>No recent activity recorded.</Text>
          ) : (
            logs.map((log, index) => (
              <View key={log.id} style={[styles.logItem, index === logs.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={styles.logIcon}>
                  <Globe color={COLORS.silver} size={18} opacity={0.4} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.logMsg}>{String(log.action || 'Security activity').replaceAll('_', ' ')}</Text>
                  <Text style={styles.logMeta}>
                    {log.ip_address || 'Unknown IP'} • {formatTime(log.created_at)}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Security Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionRow} onPress={() => navigation.navigate('ForgotPassword')}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(235, 94, 40, 0.1)' }]}>
              <Lock color={COLORS.accent} size={20} />
            </View>
            <Text style={styles.actionLabel}>Update Password</Text>
            <ChevronRight color={COLORS.silver} size={18} opacity={0.3} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionRow}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
              <Smartphone color="#3b82f6" size={20} />
            </View>
            <Text style={styles.actionLabel}>Trusted Devices</Text>
            <ChevronRight color={COLORS.silver} size={18} opacity={0.3} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionRow, styles.signOutAll]} onPress={handleSignOutAll}>
            <View style={[styles.actionIcon, { backgroundColor: 'rgba(248, 113, 113, 0.1)' }]}>
              <LogOut color="#f87171" size={20} />
            </View>
            <Text style={[styles.actionLabel, { color: '#f87171' }]}>Sign Out All Sessions</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  scrollContent: { paddingBottom: 60 },
  header: { paddingTop: 60, paddingHorizontal: 24, marginBottom: 32 },
  backBtn: { width: 44, height: 44, borderRadius: 15, backgroundColor: COLORS.glass, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  titleContainer: { gap: 8 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badgeText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  badgeRow: { flexDirection: 'row', paddingHorizontal: 24, gap: 12, marginBottom: 32 },
  healthCard: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  healthLabel: { color: COLORS.cream, fontSize: 10, fontWeight: 'bold', marginTop: 10 },
  healthStatus: { color: COLORS.silver, fontSize: 9, opacity: 0.4, marginTop: 2, fontWeight: 'bold', textTransform: 'uppercase' },
  glassPanel: { marginHorizontal: 24, backgroundColor: COLORS.glass, borderRadius: 32, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  sectionTitle: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  logItem: { flexDirection: 'row', gap: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  logIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.03)', justifyContent: 'center', alignItems: 'center' },
  logMsg: { color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  logMeta: { color: COLORS.silver, fontSize: 11, opacity: 0.4, marginTop: 4 },
  actionsContainer: { paddingHorizontal: 24, gap: 12 },
  actionRow: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  actionIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  actionLabel: { flex: 1, color: COLORS.cream, fontSize: 14, fontWeight: 'bold' },
  signOutAll: { marginTop: 12, borderColor: 'rgba(248, 113, 113, 0.1)' },
  emptyText: { color: COLORS.silver, fontSize: 13, textAlign: 'center', opacity: 0.4, marginVertical: 20 }
});
