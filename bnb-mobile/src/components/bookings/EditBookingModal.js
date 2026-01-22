import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { X, Calendar, Users, ChevronRight, Info } from 'lucide-react-native';
import { COLORS } from '../../theme/colors';
import axios from 'axios';
import { API_URL } from '../../config/api';

export default function EditBookingModal({ visible, onClose, booking, onUpdate, token }) {
  const [checkIn, setCheckIn] = useState(booking?.check_in || '');
  const [checkOut, setCheckOut] = useState(booking?.check_out || '');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    if (!checkIn || !checkOut) {
      Alert.alert("Error", "Please provide valid dates.");
      return;
    }
    setLoading(true);
    try {
      const res = await axios.patch(`${API_URL}/bookings/${booking.id}`, {
        check_in: checkIn,
        check_out: checkOut
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      onUpdate(res.data);
      onClose();
      Alert.alert("Success", "Your reservation has been updated and price recalculated.");
    } catch (err) {
      Alert.alert("Update Failed", err.response?.data?.message || "Property not available for these dates.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Modify Stay</Text>
            <TouchableOpacity onPress={onClose}>
              <X color={COLORS.cream} size={24} />
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Check In</Text>
              <TextInput
                style={styles.input}
                value={checkIn}
                onChangeText={setCheckIn}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.silver + '40'}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Check Out</Text>
              <TextInput
                style={styles.input}
                value={checkOut}
                onChangeText={setCheckOut}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.silver + '40'}
              />
            </View>

            <View style={styles.infoCard}>
              <Info color={COLORS.accent} size={16} />
              <Text style={styles.infoText}>
                Changing dates will trigger a new availability check and update your total price.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleUpdate}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.cream} />
              ) : (
                <>
                  <Text style={styles.submitText}>Update Reservation</Text>
                  <ChevronRight color={COLORS.cream} size={20} />
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  content: { backgroundColor: COLORS.dark, borderTopLeftRadius: 40, borderTopRightRadius: 40, padding: 32, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  title: { color: COLORS.cream, fontSize: 24, fontWeight: 'bold' },
  form: { gap: 20 },
  inputGroup: { gap: 8 },
  label: { color: COLORS.silver, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  input: { height: 60, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 18, paddingHorizontal: 20, color: COLORS.cream, fontSize: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  infoCard: { flexDirection: 'row', backgroundColor: 'rgba(235,94,40,0.05)', padding: 16, borderRadius: 16, gap: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(235,94,40,0.1)' },
  infoText: { flex: 1, color: COLORS.silver, fontSize: 12, lineHeight: 18 },
  submitBtn: { height: 64, backgroundColor: COLORS.accent, borderRadius: 20, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 10 },
  submitText: { color: COLORS.cream, fontSize: 16, fontWeight: 'bold' }
});
