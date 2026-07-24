import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { Colors } from '../constants/colors';
// Note: In a real app we would use @gorhom/bottom-sheet for a native drawer experience.
// Here we mock the behavior for the architecture scaffold.

export function CheckoutBottomSheet({ isVisible, onClose, totalAmount }: { isVisible: boolean, onClose: () => void, totalAmount: number }) {
  const [phone, setPhone] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS'>('IDLE');

  if (!isVisible) return null;

  const handlePay = () => {
    setStatus('PROCESSING');
    
    // Simulate Daraja STK Push flow
    setTimeout(() => {
      setStatus('SUCCESS');
      setTimeout(() => {
        setStatus('IDLE');
        onClose();
      }, 2000);
    }, 3000);
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.sheet}>
        <View style={styles.header}>
          <Text style={styles.title}>M-Pesa Checkout</Text>
          <TouchableOpacity onPress={onClose}><Text style={styles.closeText}>✕</Text></TouchableOpacity>
        </View>

        {status === 'IDLE' ? (
          <>
            <Text style={styles.amount}>Total: KES {totalAmount}</Text>
            <Text style={styles.label}>Enter Safaricom Number</Text>
            <TextInput
              style={styles.input}
              placeholder="0712 345 678"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />
            <TouchableOpacity style={styles.payButton} onPress={handlePay}>
              <Text style={styles.payButtonText}>Pay Now</Text>
            </TouchableOpacity>
          </>
        ) : status === 'PROCESSING' ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color=Colors.brand />
            <Text style={styles.statusText}>Awaiting M-Pesa PIN...</Text>
          </View>
        ) : (
          <View style={styles.center}>
            <Text style={styles.successText}>Payment Successful!</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, minHeight: 300 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 'bold' },
  closeText: { fontSize: 20, color: '#6B7280' },
  amount: { fontSize: 24, fontWeight: 'bold', color: Colors.brand, marginBottom: 20 },
  label: { fontSize: 14, color: '#4B5563', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 16, fontSize: 18, marginBottom: 20 },
  payButton: { backgroundColor: Colors.brand, padding: 16, borderRadius: 12, alignItems: 'center' },
  payButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  statusText: { marginTop: 16, fontSize: 16, color: '#4B5563' },
  successText: { fontSize: 20, fontWeight: 'bold', color: '#10B981' },
});
