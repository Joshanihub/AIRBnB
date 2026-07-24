/**
 * OnboardingScreen - Welcome/onboarding flow
 * Refactored for stability
 */

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  FlatList,
  ImageBackground,
} from 'react-native';
import { ArrowRight, ChevronRight } from 'lucide-react-native';import { Colors } from '../constants/colors';


const { width, height } = Dimensions.get('window');

// =============================================================================
// THEME CONSTANTS
// =============================================================================
const COLORS = {
  cream: '#FFFCF2',
  silver: '#CCC5B9', 
  accent: Colors.brand,
  dark: '#252422',
  glass: '#403D39',
};

const spacing = { 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 16: 64 };
const borderRadius = { lg: 16, xl: 24, full: 9999 };
const typography = {
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '5xl': 48 },
  fontWeight: { medium: '500', semibold: '600', bold: '700', black: '900' },
};

// =============================================================================
// ONBOARDING DATA
// =============================================================================
const slides = [
  {
    id: 1,
    title: 'Welcome to BNB',
    description: 'Discover amazing places to stay around the world',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800',
  },
  {
    id: 2,
    title: 'Explore Properties',
    description: 'Find the perfect home for your next adventure',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
  },
  {
    id: 3,
    title: 'Book Easily',
    description: 'Simple and secure booking process',
    image: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800',
  },
];

// =============================================================================
// MAIN COMPONENT
// =============================================================================
export default function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = () => {
    handleGetStarted();
  };

  const handleGetStarted = async () => {
    try {
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    } catch (e) {
      console.log('Error saving onboarding state:', e);
    }
    navigation?.replace('MainApp');
  };

  const renderSlide = ({ item }) => (
    <ImageBackground
      source={{ uri: item.image }}
      style={styles.slide}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.slideContent}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
    </ImageBackground>
  );

  return (
    <View style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
      />

      {/* Indicators */}
      <View style={styles.indicators}>
        {slides.map((_, index) => (
          <View
            key={index}
            style={[
              styles.indicator,
              currentIndex === index && styles.indicatorActive,
            ]}
          />
        ))}
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          {currentIndex === slides.length - 1 ? (
            <Text style={styles.nextText}>Get Started</Text>
          ) : (
            <>
              <Text style={styles.nextText}>Next</Text>
              <ChevronRight color={COLORS.cream} size={20} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

// =============================================================================
// STYLES
// =============================================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  slide: { width: width, height: height },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  slideContent: {
    position: 'absolute',
    bottom: 180,
    left: 0,
    right: 0,
    padding: spacing[6],
  },
  title: {
    color: COLORS.cream,
    fontSize: typography.fontSize['3xl'],
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing[3],
    textAlign: 'center',
  },
  description: {
    color: COLORS.cream,
    fontSize: typography.fontSize.lg,
    opacity: 0.9,
    textAlign: 'center',
    lineHeight: 28,
  },
  indicators: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  indicatorActive: {
    backgroundColor: COLORS.accent,
    width: 24,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing[6],
    paddingBottom: 40,
  },
  skipButton: {
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
  },
  skipText: {
    color: COLORS.silver,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.medium,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    paddingVertical: spacing[4],
    paddingHorizontal: spacing[6],
    borderRadius: borderRadius.xl,
  },
  nextText: {
    color: COLORS.cream,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    marginRight: spacing[2],
  },
});