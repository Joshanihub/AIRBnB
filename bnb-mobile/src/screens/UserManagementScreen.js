import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Platform,
  TextInput
} from 'react-native';
import {
  Users,
  UserPlus,
  Mail,
  Phone,
  ShieldCheck,
  X,
  Check,
  Search,
  MoreVertical
} from 'lucide-react-native';
import { COLORS } from '../theme/colors';
import { AppInput } from '../components/common/AppInput';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from '../hooks/useTranslation';
import { API_URL } from '../config/api';
import axios from 'axios';

export default function UserManagementScreen({ navigation }) {
  const { token } = useAuth();
  const { t } = useTranslation();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'client',
    password: '',
    business_name: ''
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      Alert.alert(t('errors.error'), t('errors.could_not_fetch_users'));
    } finally {
      setLoading(false);
    }
  }, [token, API_URL]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleCreateUser = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      Alert.alert(t('errors.missing_fields'), t('errors.fill_mandatory_fields'));
      return;
    }

    try {
      const res = await axios.post(`${API_URL}/admin/users`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.status === 201) {
        Alert.alert(t('success.success'), t('success.account_created_successfully'));
        setModalVisible(false);
        setFormData({ name: '', email: '', phone: '', role: 'client', password: '', business_name: '' });
        fetchUsers();
      }
    } catch (err) {
      Alert.alert(t('errors.error'), err.response?.data?.message || t('errors.failed_create_user'));
    }
  };

  const filteredUsers = Array.isArray(users) ? users.filter(u => {
    return u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
           u.email?.toLowerCase().includes(searchQuery.toLowerCase());
  }) : [];

  const UserItem = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userIconBox}>
        {item.role === 'admin' ?
          <ShieldCheck color={COLORS.accent} size={24} /> :
          <Users color={COLORS.silver} size={24} />
        }
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userSub}>{item.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={[styles.roleText, item.role === 'admin' && { color: COLORS.accent }]}>
            {item.role?.toUpperCase()}
          </Text>
        </View>
      </View>
      <TouchableOpacity style={styles.moreBtn}>
        <MoreVertical color={COLORS.silver} size={20} opacity={0.4} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Management</Text>
          <Text style={styles.subtitle}>{users.length} Total Users</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
        >
          <UserPlus color={COLORS.cream} size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchBox}>
        <Search color={COLORS.silver} size={18} opacity={0.4} />
        <TextInput
          style={styles.searchInput}
          placeholder="Find user..."
          placeholderTextColor={COLORS.silver + '40'}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.accent} size="large" />
        </View>
      ) : (
        <FlatList
          data={filteredUsers}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <UserItem item={item} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Users color={COLORS.silver} size={40} opacity={0.1} />
              <Text style={styles.emptyText}>No users found</Text>
            </View>
          }
        />
      )}

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Account</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X color={COLORS.cream} size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.tabRow}>
                <TouchableOpacity
                  style={[styles.tab, formData.role === 'client' && styles.activeTab]}
                  onPress={() => {
                    setFormData({...formData, role: 'client'});
                  }}
                >
                  <Text style={[styles.tabLabel, formData.role === 'client' && styles.activeTabLabel]}>Client</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tab, formData.role === 'admin' && styles.activeTabAdmin]}
                  onPress={() => {
                    setFormData({...formData, role: 'admin'});
                  }}
                >
                  <Text style={[styles.tabLabel, formData.role === 'admin' && styles.activeTabLabel]}>Admin</Text>
                </TouchableOpacity>
              </View>

              <AppInput label="Full Name" value={formData.name} onChangeText={t => {
                setFormData({...formData, name: t});
              }} />
              <AppInput label="Email" value={formData.email} keyboardType="email-address" onChangeText={t => {
                setFormData({...formData, email: t});
              }} />
              <AppInput label="Phone" value={formData.phone} keyboardType="phone-pad" onChangeText={t => {
                setFormData({...formData, phone: t});
              }} />
              <AppInput label="Password" value={formData.password} secureTextEntry onChangeText={t => {
                setFormData({...formData, password: t});
              }} />

              {formData.role === 'admin' && (
                <AppInput label="Business Name" value={formData.business_name} onChangeText={t => {
                  setFormData({...formData, business_name: t});
                }} />
              )}

              <TouchableOpacity style={styles.submitBtn} onPress={handleCreateUser}>
                <Text style={styles.submitText}>Finalize Account</Text>
                <Check color={COLORS.cream} size={20} />
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { paddingTop: Platform.OS === 'ios' ? 60 : 40, paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { color: COLORS.cream, fontSize: 32, fontWeight: 'bold', letterSpacing: -1 },
  subtitle: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.4 },
  addBtn: { width: 50, height: 50, borderRadius: 18, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center' },
  searchBox: { marginHorizontal: 24, height: 55, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 20 },
  searchInput: { flex: 1, color: COLORS.cream, fontSize: 14 },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  userCard: { backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  userIconBox: { width: 50, height: 50, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  userName: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  userSub: { color: COLORS.silver, fontSize: 12, opacity: 0.5, marginTop: 2 },
  roleBadge: { marginTop: 6 },
  roleText: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', opacity: 0.6 },
  moreBtn: { padding: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.dark, borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 32, height: '85%', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  modalTitle: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  tabRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 4, marginBottom: 24 },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 12 },
  activeTab: { backgroundColor: COLORS.accent },
  activeTabAdmin: { backgroundColor: '#3b82f6' },
  tabLabel: { color: COLORS.silver, fontSize: 12, fontWeight: 'bold' },
  activeTabLabel: { color: COLORS.cream },
  submitBtn: { height: 60, backgroundColor: COLORS.accent, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 20 },
  submitText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  empty: { flex: 1, marginTop: 100, alignItems: 'center', gap: 16 },
  emptyText: { color: COLORS.silver, opacity: 0.4, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 2 }
});
