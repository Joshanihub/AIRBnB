import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ImageBackground,
  Dimensions
} from 'react-native';
import { Building2, ArrowRight, ShieldCheck, Star } from 'lucide-react-native';
import { COLORS } from '../theme/colors';

const { width } = Dimensions.get('window');

export default function AddRoomScreen({ navigation }) {
  // Check if user is already an admin - if so, redirect to actual add form
  // Otherwise, show this "Become Owner" landing screen

  return (
    <View style={styles.container}>
      <ImageBackground 
        source={{ uri: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750' }}
        style={styles.hero}
      >
        <View style={styles.overlay}>
          <View style={styles.badge}>
            <Star color={COLORS.accent} size={12} fill={COLORS.accent} />
            <Text style={styles.badgeText}>Hosting Program</Text>
          </View>
          <Text style={styles.title}>List your property on AIRBnb</Text>
          <Text style={styles.subtitle}>
            Join our premium network of hosts and start earning from your coastal retreats.
          </Text>
          
          <TouchableOpacity 
            style={styles.btn}
            onPress={() => navigation.navigate('Register', { role: 'admin' })}
          >
            <Text style={styles.btnText}>Start Hosting Now</Text>
            <ArrowRight color={COLORS.cream} size={20} />
          </TouchableOpacity>
        </View>
      </ImageBackground>

      <View style={styles.benefitSection}>
        <Benefit item="Automated M-Pesa Payouts" />
        <Benefit item="Verified Guest Network" />
        <Benefit item="24/7 Support & Security" />
      </View>
    </View>
  );
}

function Benefit({ item }) {
  return (
    <View style={styles.benefitItem}>
      <ShieldCheck color="#4ade80" size={20} />
      <Text style={styles.benefitText}>{item}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  hero: { width: width, height: 500 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', padding: 32, justifyContent: 'flex-end' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(235,94,40,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, alignSelf: 'flex-start', marginBottom: 16 },
  badgeText: { color: COLORS.accent, fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1 },
  title: { color: COLORS.cream, fontSize: 42, fontWeight: 'bold', letterSpacing: -2, lineHeight: 42, marginBottom: 16 },
  subtitle: { color: COLORS.cream, fontSize: 16, opacity: 0.8, lineHeight: 24, marginBottom: 32 },
  btn: { backgroundColor: COLORS.accent, height: 64, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  btnText: { color: COLORS.cream, fontSize: 18, fontWeight: 'bold' },
  benefitSection: { padding: 32, gap: 20 },
  benefitItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  benefitText: { color: COLORS.silver, fontSize: 14, fontWeight: 'bold', opacity: 0.8 }
});
