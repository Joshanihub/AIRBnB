import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  FlatList,
  ImageBackground,
  SafeAreaView
} from 'react-native';
import { COLORS } from '../theme/colors';
import { useTranslation } from '../hooks/useTranslation';
import { ArrowRight, Map as MapIcon, ShieldCheck, Zap } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    key: 'welcome',
    title: 'onboarding.welcome',
    desc: 'onboarding.welcomeDesc',
    icon: <ShieldCheck color={COLORS.accent} size={48} />,
    image: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2'
  },
  {
    key: 'explore',
    title: 'onboarding.explore',
    desc: 'onboarding.exploreDesc',
    icon: <MapIcon color={COLORS.accent} size={48} />,
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e'
  },
  {
    key: 'book',
    title: 'onboarding.book',
    desc: 'onboarding.bookDesc',
    icon: <Zap color={COLORS.accent} size={48} />,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4'
  }
];

export default function OnboardingScreen({ navigation }) {
  const { t } = useTranslation();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const handleNext = async () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current.scrollToIndex({ index: currentIndex + 1 });
    } else {
      await AsyncStorage.setItem('has_onboarded', 'true');
      navigation.replace('Login');
    }
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem('has_onboarded', 'true');
    navigation.replace('Login');
  };

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <ImageBackground source={{ uri: item.image }} style={styles.image}>
              <View style={styles.overlay} />
              <SafeAreaView style={styles.content}>
                <View style={styles.iconContainer}>
                  {item.icon}
                </View>
                <Text style={styles.title}>{t(item.title)}</Text>
                <Text style={styles.desc}>{t(item.desc)}</Text>
              </SafeAreaView>
            </ImageBackground>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {slides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                currentIndex === i && styles.activeDot
              ]}
            />
          ))}
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity onPress={handleSkip} style={styles.skipBtn}>
            <Text style={styles.skipText}>{t('onboarding.skip')}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleNext} style={styles.nextBtn}>
            <Text style={styles.nextText}>
              {currentIndex === slides.length - 1 ? t('onboarding.start') : t('onboarding.next')}
            </Text>
            <ArrowRight color={COLORS.cream} size={18} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  slide: { width, height },
  image: { flex: 1, justifyContent: 'flex-end' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(37, 36, 34, 0.6)',
  },
  content: {
    padding: 32,
    paddingBottom: 150,
  },
  iconContainer: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(235, 94, 40, 0.1)',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(235, 94, 40, 0.2)',
  },
  title: {
    color: COLORS.cream,
    fontSize: 40,
    fontWeight: 'bold',
    tracking: -1,
    lineHeight: 44,
    marginBottom: 16,
  },
  desc: {
    color: COLORS.silver,
    fontSize: 18,
    lineHeight: 26,
    opacity: 0.8,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    padding: 32,
    paddingBottom: 50,
  },
  pagination: {
    flexDirection: 'row',
    marginBottom: 32,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 252, 242, 0.2)',
    marginRight: 8,
  },
  activeDot: {
    width: 24,
    backgroundColor: COLORS.accent,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipBtn: {
    paddingVertical: 12,
  },
  skipText: {
    color: COLORS.silver,
    fontWeight: '600',
    fontSize: 16,
  },
  nextBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  nextText: {
    color: COLORS.cream,
    fontWeight: 'bold',
    fontSize: 16,
  }
});
