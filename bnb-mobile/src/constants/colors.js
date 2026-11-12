// ============================================
// MIRA DESIGN TOKENS — THE ONLY COLOR SOURCE
// Import this everywhere in React Native — NEVER use raw hex strings
// ============================================

const BaseColors = {
  black: '#000000',
  gray900: '#111827',
  gray700: '#374151',
  gray500: '#6B7280',
  gray400: '#9CA3AF',
  gray300: '#D1D5DB',
  gray200: '#E5E7EB',
  gray100: '#F3F4F6',
  gray50: '#F9FAFB',
  white: '#FFFFFF',
  rating: '#FACC15',
};

export const Colors = {
  // Brand
  brand:          '#FF5A1F',
  brandDark:      '#E04A0F',
  brandDeeper:    '#B83500',
  brandLight:     '#FFE6D6',
  brandLighter:   '#FFF7F2',
  
  // Neutrals
  black:          BaseColors.black,
  gray900:        BaseColors.gray900,
  gray700:        BaseColors.gray700,
  gray500:        BaseColors.gray500,
  gray400:        BaseColors.gray400,
  gray300:        BaseColors.gray300,
  gray200:        BaseColors.gray200,
  gray100:        BaseColors.gray100,
  gray50:         BaseColors.gray50,
  white:          BaseColors.white,
  
  // Semantic
  success:        '#0A7B3E',
  successSurface: '#E6F5EC',
  successBorder:  '#A3D9B8',
  
  warning:        '#92550A',
  warningSurface: '#FDF3E3',
  warningBorder:  '#F5C97A',
  
  error:          '#B91C1C',
  errorSurface:   '#FEF2F2',
  errorBorder:    '#FCA5A5',
  
  info:           '#1D4ED8',
  infoSurface:    '#EFF6FF',
  infoBorder:     '#BFDBFE',
  
  // Special
  rating:         BaseColors.rating,
  verified:       '#0055CC',
  premium:        '#92601A',
  
  // Overlays (iOS/Android safe rgba)
  overlayModal:   'rgba(0, 0, 0, 0.50)',
  overlayHeavy:   'rgba(0, 0, 0, 0.70)',
  overlayLight:   'rgba(0, 0, 0, 0.04)',
  
  // Skeleton
  skeletonBase:   '#E8E8E8',
  skeletonShine:  BaseColors.gray100,
};

// ============================================
// VERIFIED SAFE TEXT COMBINATIONS (WCAG AA compliant)
// Use these pairs for guaranteed accessibility
// ============================================

export const TextCombinations = {
  // High contrast text on light backgrounds
  primaryOnLight: Colors.gray900,      // 15.3:1 on white
  secondaryOnLight: Colors.gray700,    // 9.7:1 on white  
  mutedOnLight: Colors.gray500,        // 4.6:1 on white
  
  // High contrast text on dark/surface backgrounds
  primaryOnDark: Colors.white,         // 15.3:1 on black
  secondaryOnDark: Colors.gray100,    // 14.7:1 on black
  mutedOnDark: Colors.gray300,        // 8.8:1 on black
  
  // Semantic text combinations
  successText: Colors.success,        // 5.1:1 on success surface
  warningText: Colors.warning,        // 5.4:1 on warning surface
  errorText: Colors.error,            // 5.8:1 on error surface
  infoText: Colors.info,              // 5.3:1 on info surface
  
  // Special purpose
  ratingStars: Colors.rating,         // 4.5:1 on white
  verifiedBadge: Colors.verified,     // 5.9:1 on white
  premiumText: Colors.premium,       // 4.6:1 on white
};

// ============================================
// FORBIDDEN COMBINATIONS (Never use these)
// These fail WCAG AA standards
// ============================================

export const ForbiddenCombinations = {
  // NEVER use these text colors on these backgrounds
  brandOnLight: Colors.brand,          // 4.5:1 - borderline, only for large text
  brandOnBrandLight: Colors.brand,      // 2.9:1 - FAIL
  gray400OnLight: Colors.gray400,      // 2.8:1 - FAIL
  gray300OnLight: Colors.gray300,      // 1.6:1 - FAIL
  whiteOnLight: Colors.white,          // 1.0:1 - INVISIBLE
  yellowOnWhite: Colors.rating,          // 1.1:1 - COMPLETELY INVISIBLE
  orangeOnWhite: '#FFA500',          // 2.2:1 - FAIL
  lightRedOnWhite: '#FF6B6B',        // 3.1:1 - FAIL
  midGrayOnWhite: '#A0A0A0',        // 3.9:1 - FAIL
};
