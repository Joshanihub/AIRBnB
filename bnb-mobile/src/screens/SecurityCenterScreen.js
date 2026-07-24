/**
 * SecurityCenterScreen - Mobile security management
 * Shows security score, sessions, activity, and privacy settings
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { 
  Shield, ShieldCheck, Lock, Key, Smartphone, 
  Eye, AlertTriangle, Check, X, RefreshCw, History,
  MapPin, Clock, Monitor, Trash2, LogOut, Bell,
  Fingerprint, Download, ChevronRight, Settings
} from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config/api';
import { supabase } from '../lib/supabase';import { Colors } from '../constants/colors';


const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
  success: Colors.success,
  warning: '#EAB308',
  error: Colors.error,
  info: Colors.info,
};

export default function SecurityCenterScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [sessions, setSessions] = useState([]);
  const [activityLog, setActivityLog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const [securityScore, setSecurityScore] = useState(0);
  const [user, setUser] = useState(null);
  const [marketingEnabled, setMarketingEnabled] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(false);

  useEffect(() => {
    loadUserData();
    fetchSecurityData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      if (!supabase) {
        setSessions([]);
        setActivityLog([]);
        setLoading(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      
      if (!token) {
        setLoading(false);
        return;
      }

      // Fetch sessions
      try {
        const sessionsRes = await fetch(`${API_URL}/auth/sessions`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (sessionsRes.ok) {
          const data = await sessionsRes.json();
          setSessions(data.sessions || []);
        }
      } catch (e) {
        if (__DEV__) {
          console.warn('Sessions unavailable:', e?.message || e);
        }
        setSessions([]);
      }

      // Fetch activity
      try {
        const activityRes = await fetch(`${API_URL}/auth/activity`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (activityRes.ok) {
          const data = await activityRes.json();
          setActivityLog(data.activities || []);
        }
      } catch (e) {
        if (__DEV__) {
          console.warn('Activity unavailable:', e?.message || e);
        }
        setActivityLog([]);
      }

      // Calculate security score
      calculateSecurityScore();
    } catch (error) {
      console.error('Failed to fetch security data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSecurityScore = () => {
    let score = 0;
    score += 20; // Base score
    if (user?.is_verified) score += 20;
    if (twoFAEnabled) score += 30;
    score += 15; // Strong password
    if (sessions.length < 5) score += 15;
    setSecurityScore(Math.min(100, score));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return COLORS.success;
    if (score >= 60) return COLORS.warning;
    if (score >= 40) return COLORS.accent;
    return COLORS.error;
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Strong';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Weak';
  };

  const handleRevokeSession = (sessionId) => {
    Alert.alert(
      'Revoke Session',
      'Are you sure you want to sign out this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Revoke', 
          style: 'destructive',
          onPress: async () => {
            try {
              if (!supabase) return;

              const { data } = await supabase.auth.getSession();
              const token = data.session?.access_token;
              await fetch(`${API_URL}/auth/sessions/${sessionId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
              });
              setSessions(sessions.filter(s => s.id !== sessionId));
            } catch (error) {
              console.error('Failed to revoke session:', error);
            }
          }
        }
      ]
    );
  };

  const handleRevokeAllSessions = () => {
    Alert.alert(
      'Sign Out All Devices',
      'This will sign you out of all other devices. You will need to sign in again on those devices.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out All', 
          style: 'destructive',
          onPress: async () => {
            try {
              if (!supabase) return;

              const { data } = await supabase.auth.getSession();
              const token = data.session?.access_token;
              await fetch(`${API_URL}/auth/sessions/revoke-all`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }
              });
              setSessions(sessions.filter(s => s.is_current));
            } catch (error) {
              console.error('Failed to revoke all sessions:', error);
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderOverview = () => (
    <View style={styles.tabContent}>
      {/* Security Score */}
      <View style={styles.scoreCard}>
        <View style={styles.scoreCircle}>
          <Text style={[styles.scoreNumber, { color: getScoreColor(securityScore) }]}>
            {securityScore}
          </Text>
        </View>
        <View style={styles.scoreInfo}>
          <Text style={styles.scoreLabel}>Security Score</Text>
          <Text style={[styles.scoreStatus, { color: getScoreColor(securityScore) }]}>
            {getScoreLabel(securityScore)}
          </Text>
          <Text style={styles.scoreDesc}>
            {securityScore >= 80 
              ? 'Your account is well protected!'
              : securityScore >= 60
              ? 'Consider enabling 2FA for better security.'
              : 'Review security recommendations below.'}
          </Text>
        </View>
      </View>

      {/* Security Checklist */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Security Checklist</Text>
        
        <View style={styles.checkItem}>
          <View style={[styles.checkIcon, { backgroundColor: user?.is_verified ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }]}>
            {user?.is_verified 
              ? <Check size={18} color={COLORS.success} />
              : <X size={18} color={COLORS.error} />
            }
          </View>
          <View style={styles.checkInfo}>
            <Text style={styles.checkTitle}>Email Verified</Text>
            <Text style={styles.checkDesc}>Your email is confirmed</Text>
          </View>
        </View>

        <View style={styles.checkItem}>
          <View style={[styles.checkIcon, { backgroundColor: twoFAEnabled ? 'rgba(34,197,94,0.1)' : 'rgba(234,179,8,0.1)' }]}>
            {twoFAEnabled 
              ? <Check size={18} color={COLORS.success} />
              : <AlertTriangle size={18} color={COLORS.warning} />
            }
          </View>
          <View style={styles.checkInfo}>
            <Text style={styles.checkTitle}>Two-Factor Auth</Text>
            <Text style={styles.checkDesc}>{twoFAEnabled ? '2FA is enabled' : 'Add extra security'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.checkButton}
            onPress={() => Alert.alert('2FA', 'Two-factor authentication setup coming soon!')}
          >
            <Text style={styles.checkButtonText}>{twoFAEnabled ? 'Manage' : 'Enable'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.checkItem}>
          <View style={[styles.checkIcon, { backgroundColor: 'rgba(34,197,94,0.1)' }]}>
            <Check size={18} color={COLORS.success} />
          </View>
          <View style={styles.checkInfo}>
            <Text style={styles.checkTitle}>Strong Password</Text>
            <Text style={styles.checkDesc}>Password meets requirements</Text>
          </View>
          <TouchableOpacity 
            style={styles.checkButton}
            onPress={() => navigation?.navigate('ChangePassword')}
          >
            <Text style={styles.checkButtonText}>Change</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.checkItem} onPress={() => setActiveTab('sessions')}>
          <View style={[styles.checkIcon, { backgroundColor: sessions.length <= 3 ? 'rgba(34,197,94,0.1)' : 'rgba(234,179,8,0.1)' }]}>
            <Monitor size={18} color={sessions.length <= 3 ? COLORS.success : COLORS.warning} />
          </View>
          <View style={styles.checkInfo}>
            <Text style={styles.checkTitle}>Active Sessions</Text>
            <Text style={styles.checkDesc}>{sessions.length} active session{sessions.length !== 1 ? 's' : ''}</Text>
          </View>
          <ChevronRight size={16} color={COLORS.silver} />
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={() => setActiveTab('sessions')}>
          <LogOut size={20} color={COLORS.accent} />
          <Text style={styles.actionText}>Sign Out All Devices</Text>
          <ChevronRight size={16} color={COLORS.silver} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => setActiveTab('activity')}>
          <History size={20} color={COLORS.accent} />
          <Text style={styles.actionText}>View Activity Log</Text>
          <ChevronRight size={16} color={COLORS.silver} />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => setActiveTab('privacy')}>
          <Lock size={20} color={COLORS.accent} />
          <Text style={styles.actionText}>Privacy Settings</Text>
          <ChevronRight size={16} color={COLORS.silver} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderSessions = () => (
    <View style={styles.tabContent}>
      <View style={styles.sessionsHeader}>
        <Text style={styles.sectionTitle}>Active Sessions</Text>
        <TouchableOpacity onPress={handleRevokeAllSessions}>
          <Text style={styles.revokeAllText}>Sign Out All</Text>
        </TouchableOpacity>
      </View>

      {sessions.map((session) => (
        <View key={session.id} style={[styles.sessionItem, session.is_current && styles.sessionItemActive]}>
          <View style={styles.sessionIcon}>
            <Monitor size={24} color={session.is_current ? COLORS.success : COLORS.silver} />
          </View>
          <View style={styles.sessionInfo}>
            <View style={styles.sessionNameRow}>
              <Text style={styles.sessionName}>{session.device_info || 'Unknown Device'}</Text>
              {session.is_current && (
                <View style={styles.currentBadge}>
                  <Text style={styles.currentBadgeText}>Current</Text>
                </View>
              )}
            </View>
            <Text style={styles.sessionTime}>
              <Clock size={12} color={COLORS.silver} /> {formatDate(session.created_at)}
            </Text>
          </View>
          {!session.is_current && (
            <TouchableOpacity 
              style={styles.sessionDelete}
              onPress={() => handleRevokeSession(session.id)}
            >
              <Trash2 size={18} color={COLORS.error} />
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  );

  const renderActivity = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Recent Activity</Text>
      
      {activityLog.map((log) => (
        <View key={log.id} style={styles.activityItem}>
          <View style={[
            styles.activityIcon,
            { backgroundColor: log.action.includes('LOGIN') ? 'rgba(34,197,94,0.1)' : 
                            log.action.includes('FAILED') ? 'rgba(239,68,68,0.1)' : 'rgba(59,130,246,0.1)' }
          ]}>
            <Shield size={16} color={
              log.action.includes('LOGIN') ? COLORS.success :
              log.action.includes('FAILED') ? COLORS.error : COLORS.info
            } />
          </View>
          <View style={styles.activityInfo}>
            <Text style={styles.activityAction}>{log.action.replace(/_/g, ' ')}</Text>
            <View style={styles.activityMeta}>
              <MapPin size={10} color={COLORS.silver} />
              <Text style={styles.activityMetaText}>{log.ip_address}</Text>
              <Clock size={10} color={COLORS.silver} style={{ marginLeft: 8 }} />
              <Text style={styles.activityMetaText}>{formatDate(log.created_at)}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderPrivacy = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Privacy Settings</Text>
      
      <View style={styles.privacyItem}>
        <View style={styles.privacyInfo}>
          <Eye size={20} color={COLORS.accent} />
          <View style={styles.privacyText}>
            <Text style={styles.privacyTitle}>Profile Visibility</Text>
            <Text style={styles.privacyDesc}>Who can see your profile</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.privacySelect}>
          <Text style={styles.privacySelectText}>Public</Text>
          <ChevronRight size={14} color={COLORS.silver} />
        </TouchableOpacity>
      </View>

      <View style={styles.privacyItem}>
        <View style={styles.privacyInfo}>
          <Bell size={20} color={COLORS.accent} />
          <View style={styles.privacyText}>
            <Text style={styles.privacyTitle}>Marketing Emails</Text>
            <Text style={styles.privacyDesc}>Receive promotions and offers</Text>
          </View>
        </View>
        <Switch
          value={marketingEnabled}
          onValueChange={setMarketingEnabled}
          trackColor={{ false: COLORS.glass, true: COLORS.accent }}
          thumbColor={COLORS.cream}
        />
      </View>

      <View style={styles.privacyItem}>
        <View style={styles.privacyInfo}>
          <MapPin size={20} color={COLORS.accent} />
          <View style={styles.privacyText}>
            <Text style={styles.privacyTitle}>Location Sharing</Text>
            <Text style={styles.privacyDesc}>Allow location access</Text>
          </View>
        </View>
        <Switch
          value={locationEnabled}
          onValueChange={setLocationEnabled}
          trackColor={{ false: COLORS.glass, true: COLORS.accent }}
          thumbColor={COLORS.cream}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Data Management</Text>
        
        <TouchableOpacity style={styles.dataButton}>
          <Download size={20} color={COLORS.accent} />
          <Text style={styles.dataButtonText}>Download Your Data</Text>
          <ChevronRight size={16} color={COLORS.silver} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.dataButton, styles.deleteButton]}
          onPress={() => Alert.alert(
            'Delete Account',
            'This action cannot be undone. All your data will be permanently deleted.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Delete', style: 'destructive' }
            ]
          )}
        >
          <Trash2 size={20} color={COLORS.error} />
          <Text style={[styles.dataButtonText, { color: COLORS.error }]}>Delete Account</Text>
          <ChevronRight size={16} color={COLORS.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation?.goBack()} style={styles.backButton}>
          <ChevronRight size={24} color={COLORS.cream} style={{ transform: [{ rotate: '180deg' }] }} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security Center</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {[
          { id: 'overview', label: 'Overview', icon: Shield },
          { id: 'sessions', label: 'Sessions', icon: Monitor },
          { id: 'activity', label: 'Activity', icon: History },
          { id: 'privacy', label: 'Privacy', icon: Lock },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, activeTab === tab.id && styles.tabActive]}
            onPress={() => setActiveTab(tab.id)}
          >
            <tab.icon size={16} color={activeTab === tab.id ? COLORS.cream : COLORS.silver} />
            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'sessions' && renderSessions()}
        {activeTab === 'activity' && renderActivity()}
        {activeTab === 'privacy' && renderPrivacy()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.dark },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backButton: { padding: 8 },
  headerTitle: { color: COLORS.cream, fontSize: 20, fontWeight: 'bold' },
  headerRight: { width: 40 },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginHorizontal: 4,
    borderRadius: 12,
    backgroundColor: COLORS.glass,
  },
  tabActive: { backgroundColor: COLORS.accent },
  tabText: { color: COLORS.silver, fontSize: 12, marginLeft: 6 },
  tabTextActive: { color: COLORS.cream },
  scrollView: { flex: 1 },
  tabContent: { padding: 16 },
  section: { marginBottom: 24 },
  sectionTitle: { color: COLORS.cream, fontSize: 16, fontWeight: '600', marginBottom: 12 },
  
  // Score Card
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: { fontSize: 28, fontWeight: 'bold' },
  scoreInfo: { flex: 1, marginLeft: 16 },
  scoreLabel: { color: COLORS.silver, fontSize: 12 },
  scoreStatus: { fontSize: 18, fontWeight: 'bold', marginTop: 4 },
  scoreDesc: { color: COLORS.silver, fontSize: 12, marginTop: 8 },
  
  // Checklist
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  checkIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  checkInfo: { flex: 1, marginLeft: 12 },
  checkTitle: { color: COLORS.cream, fontSize: 14, fontWeight: '500' },
  checkDesc: { color: COLORS.silver, fontSize: 12, marginTop: 2 },
  checkButton: {
    backgroundColor: 'rgba(235,94,40,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  checkButtonText: { color: COLORS.accent, fontSize: 12, fontWeight: '600' },
  
  // Actions
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  actionText: { color: COLORS.cream, fontSize: 14, flex: 1, marginLeft: 12 },
  
  // Sessions
  sessionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  revokeAllText: { color: COLORS.error, fontSize: 12, fontWeight: '600' },
  sessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  sessionItemActive: { borderWidth: 1, borderColor: COLORS.success },
  sessionIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' },
  sessionInfo: { flex: 1, marginLeft: 12 },
  sessionNameRow: { flexDirection: 'row', alignItems: 'center' },
  sessionName: { color: COLORS.cream, fontSize: 14, fontWeight: '500' },
  currentBadge: { backgroundColor: 'rgba(34,197,94,0.2)', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginLeft: 8 },
  currentBadgeText: { color: COLORS.success, fontSize: 10, fontWeight: '600' },
  sessionTime: { color: COLORS.silver, fontSize: 12, marginTop: 4 },
  sessionDelete: { padding: 8 },
  
  // Activity
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  activityIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  activityInfo: { flex: 1, marginLeft: 12 },
  activityAction: { color: COLORS.cream, fontSize: 13, textTransform: 'capitalize' },
  activityMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  activityMetaText: { color: COLORS.silver, fontSize: 11, marginLeft: 4 },
  
  // Privacy
  privacyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  privacyInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  privacyText: { marginLeft: 12 },
  privacyTitle: { color: COLORS.cream, fontSize: 14, fontWeight: '500' },
  privacyDesc: { color: COLORS.silver, fontSize: 12, marginTop: 2 },
  privacySelect: { flexDirection: 'row', alignItems: 'center' },
  privacySelectText: { color: COLORS.silver, fontSize: 12 },
  dataButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.glass,
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  deleteButton: { backgroundColor: 'rgba(239,68,68,0.1)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.2)' },
  dataButtonText: { color: COLORS.cream, fontSize: 14, flex: 1, marginLeft: 12 },
});
