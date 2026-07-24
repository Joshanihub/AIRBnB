import { Colors } from '../constants/colors';
export const COLORS = {
  // Primary Palette - Enhanced for Accessibility
  cream: '#FFFCF2',
  silver: '#A0A0A0', // Darkened from #CCC5B9 for better contrast
  accent: '#FF385C',
  dark: '#1A1A1A', // Darkened from #252422 for better contrast
  glass: '#2A2A2A', // Lightened from #403D39 for better text contrast
  
  // High Contrast Text Colors
  textPrimary: Colors.white,
  textSecondary: Colors.gray100,
  textMuted: '#CCCCCC',
  textDisabled: Colors.gray400,
  
  // Functional Colors - Enhanced Contrast
  success: '#0A7B3E', // MIRA success
  error: '#B91C1C', // MIRA error
  info: '#1D4ED8', // MIRA info
  warning: '#92550A', // MIRA warning
  
  // Opacity variants for Glassmorphism - Enhanced
  glassBackground: 'rgba(42, 42, 42, 0.75)', // Darker background
  glassBorder: 'rgba(160, 160, 160, 0.2)', // Brighter border
  accentLow: 'rgba(255, 56, 92, 0.15)', // MIRA accent alpha
  whiteLow: 'rgba(255, 255, 255, 0.08)', // Stronger white
};
