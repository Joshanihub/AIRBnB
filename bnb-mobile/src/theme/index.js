/**
 * Mira Mobile Theme System
 * Central theme export maintaining backward compatibility
 * while providing modern design tokens
 */

import { designTokens } from './design-tokens';
import { COLORS as legacyColors } from './colors';

// Debug: Check if designTokens is properly imported
if (!designTokens) {
  console.error('designTokens is undefined - check design-tokens.js export');
}

// Modern design tokens - use direct access to prevent destructuring errors
export const tokenColors = designTokens?.colors || {};
export const typography = designTokens?.typography || {
  fontFamily: { sans: 'System' },
  fontSize: { xs: 12, sm: 14, base: 16, lg: 18, xl: 20 },
  fontWeight: { normal: '400', semibold: '600', bold: '700' },
  textStyle: {},
  lineHeight: { normal: 1.5 },
  letterSpacing: { normal: 0 }
};
export const spacing = designTokens?.spacing || { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24 };
export const borderRadius = designTokens?.borderRadius || { sm: 4, md: 8, lg: 16, xl: 24 };
export const shadows = designTokens?.shadows || { none: {}, base: {} };
export const animation = designTokens?.animation || { presets: {}, easing: {} };
export const layout = designTokens?.layout || {};
export const accessibility = designTokens?.accessibility || {};
export const platform = designTokens?.platform || {};

// Legacy color mapping for backward compatibility
export const COLORS = {
  // Keep existing colors for compatibility
  cream: legacyColors.cream,
  silver: legacyColors.silver,
  accent: legacyColors.accent,
  dark: legacyColors.dark,
  glass: legacyColors.glass,
  
  // Add new semantic colors
  ...tokenColors.semantic,
  
  // Glass morphism colors
  glassBackground: tokenColors.glassMorphism?.background,
  glassBorder: tokenColors.glassMorphism?.border,
  accentLow: tokenColors.glassMorphism?.accentLow,
  whiteLow: tokenColors.glassMorphism?.whiteLow,
};

// Enhanced color palette
export const colors = {
  ...tokenColors,
  // Legacy support
  legacy: COLORS,
};

// Typography helpers
export const textStyles = typography.textStyle;
export const fontSizes = typography.fontSize;
export const fontWeights = typography.fontWeight;

// Spacing helpers
export const sizes = spacing;
export const gaps = spacing;

// Component-specific sizing with comprehensive fallbacks
export const componentSizes = {
  button: (layout && layout.component && layout.component.button) ? layout.component.button : {
    small: 36,
    medium: 44,
    large: 52,
  },
  input: (layout && layout.component && layout.component.input) ? layout.component.input : {
    small: 36,
    medium: 44,
    large: 52,
  },
  card: (layout && layout.card) ? layout.card : {
    small: { width: 160, height: 200 },
    medium: { width: 200, height: 250 },
    large: { width: '100%', height: 300 },
  },
  touchTarget: (layout && layout.touchTarget) ? layout.touchTarget : {
    min: 44,
    comfortable: 48,
  },
};

// Animation presets
export const animations = animation.presets;
export const easings = animation.easing;

// Shadow presets
export const shadowStyles = shadows;

// Border radius presets
export const radius = borderRadius;

// Accessibility helpers
export const a11y = accessibility;

// Platform helpers
export const platformConfig = platform;

// Theme object for styled components or theming libraries
export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animation,
  layout,
  accessibility,
  platform,
  // Legacy support
  COLORS,
};

export default theme;
