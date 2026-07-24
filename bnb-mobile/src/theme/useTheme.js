/**
 * Enhanced Theme Hook - World-Class Mobile UX
 * Dynamic theming, dark mode, and accessibility
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { designTokens } from '../theme/design-tokens';import { Colors } from '../constants/colors';


const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export function ThemeProvider({ children }) {
  const colorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('system'); // 'light', 'dark', 'system'
  const [isHighContrast, setIsHighContrast] = useState(false);
  const [isReducedMotion, setIsReducedMotion] = useState(false);

  // Load saved preferences
  useEffect(() => {
    const loadThemePreferences = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('themeMode');
        const savedHighContrast = await AsyncStorage.getItem('highContrast');
        const savedReducedMotion = await AsyncStorage.getItem('reducedMotion');

        if (savedTheme) setThemeMode(savedTheme);
        if (savedHighContrast) setIsHighContrast(JSON.parse(savedHighContrast));
        if (savedReducedMotion) setIsReducedMotion(JSON.parse(savedReducedMotion));
      } catch (error) {
        console.error('Failed to load theme preferences:', error);
      }
    };

    loadThemePreferences();
  }, []);

  // Save preferences when they change
  useEffect(() => {
    AsyncStorage.setItem('themeMode', themeMode);
  }, [themeMode]);

  useEffect(() => {
    AsyncStorage.setItem('highContrast', JSON.stringify(isHighContrast));
  }, [isHighContrast]);

  useEffect(() => {
    AsyncStorage.setItem('reducedMotion', JSON.stringify(isReducedMotion));
  }, [isReducedMotion]);

  // Determine actual theme
  const isDark = themeMode === 'system' 
    ? colorScheme === 'dark' 
    : themeMode === 'dark';

  // Create theme object with accessibility adjustments
  const theme = {
    mode: themeMode,
    isDark,
    isHighContrast,
    isReducedMotion,
    colors: {
      // Apply high contrast adjustments if needed
      ...designTokens.colors,
      ...(isHighContrast && {
        primary: {
          ...designTokens.colors.primary,
          500: Colors.white, // Higher contrast accent
          600: Colors.black, // Higher contrast for text
        },
        text: {
          ...designTokens.colors.text,
          primary: Colors.white, // Pure white for high contrast
          secondary: Colors.black, // Pure black for high contrast
        },
        background: {
          ...designTokens.colors.background,
          primary: Colors.black, // Pure black background
          dark: Colors.white, // Pure white for dark mode
        },
        border: {
          ...designTokens.colors.border,
          primary: Colors.white, // High contrast borders
        },
      }),
    },
    typography: {
      ...designTokens.typography,
      // Apply accessibility adjustments
      ...(isHighContrast && {
        fontSize: {
          ...designTokens.typography.fontSize,
          base: 18, // Slightly larger for better readability
          sm: 16,
          xs: 14,
        },
      }),
    },
    spacing: designTokens.spacing,
    borderRadius: designTokens.borderRadius,
    shadows: {
      ...designTokens.shadows,
      // Reduce shadows for high contrast mode
      ...(isHighContrast && {
        lg: {
          ...designTokens.shadows.lg,
          shadowOpacity: 0.3, // Reduced opacity for better contrast
        },
        xl: {
          ...designTokens.shadows.xl,
          shadowOpacity: 0.3,
        },
      }),
    },
    animation: {
      ...designTokens.animation,
      // Disable or reduce animations for reduced motion preference
      ...(isReducedMotion && {
        duration: {
          ...designTokens.animation.duration,
          normal: 0, // No animations
          slow: 0,
          fast: 0,
        },
      }),
    },
    layout: designTokens.layout,
    accessibility: designTokens.accessibility,
  };

  const value = {
    theme,
    setThemeMode,
    setIsHighContrast,
    setIsReducedMotion,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export default ThemeProvider;
