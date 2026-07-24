import { Platform, StyleSheet } from 'react-native';
import { COLORS } from './colors';
import { Colors } from '../constants/colors';

const glassPanelShadow = Platform.select({
  web: {
    boxShadow: '0px 8px 32px rgba(0, 0, 0, 0.3)',
  },
  default: {
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 32,
    elevation: 8,
  },
});

export const commonStyles = StyleSheet.create({
  // Global Glass Panel
  glassPanel: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    padding: 24,
    ...glassPanelShadow,
  },

  // Premium Inputs
  input: {
    backgroundColor: COLORS.whiteLow,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 20,
    paddingVertical: 16,
    color: COLORS.cream,
    fontSize: 16,
  },

  // Button Variants
  btnPrimary: {
    backgroundColor: COLORS.accent,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnPrimaryText: {
    color: COLORS.cream,
    fontWeight: 'bold',
    fontSize: 16,
  },

  btnGlass: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnGlassText: {
    color: COLORS.cream,
    fontWeight: 'bold',
    fontSize: 16,
  },

  // Accessibility Focused Labels
  label: {
    color: COLORS.silver,
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 10,
    opacity: 0.4,
    marginLeft: 4,
  },

  // Badges
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  badgeSuccess: {
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    borderColor: 'rgba(74, 222, 128, 0.2)',
  },
  badgeSuccessText: {
    color: COLORS.success,
  }
});
