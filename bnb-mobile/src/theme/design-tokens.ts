import { Colors } from '../constants/colors';
/**
 * Mira Mobile Design System Tokens
 * React Native compatible design tokens for mobile applications
 */

export const colors = {
  // Primary brand colors
  primary: {
    50: '#FFF7F2',
    100: '#FFE6D6',
    200: '#FFC49E',
    300: '#FF9D66',
    400: '#F77737',
    500: Colors.brand, // Primary accent
    600: Colors.brandDark,
    700: '#9F3513',
    800: '#7A290F',
    900: '#5C1F0B',
    950: '#351005',
  },

  // Secondary brand colors
  secondary: {
    50: '#F0FDFA',
    100: '#CCFBF1',
    200: '#99F6E4',
    300: '#5EEAD4',
    400: '#2DD4BF',
    500: '#14B8A6', // Secondary accent
    600: '#0D9488',
    700: '#0F766E',
    800: '#115E59',
    900: '#134E4A',
    950: '#042F2E',
  },

  // Neutral palette
  neutral: {
    0: Colors.white,
    50: Colors.gray50,
    100: Colors.gray100,
    200: '#E5E5E5',
    300: '#D4D4D4',
    400: '#A3A3A3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#262626',
    900: '#171717',
    950: '#0A0A0A',
  },

  // Semantic colors
  semantic: {
    success: {
      50: '#F0FDF4',
      100: '#DCFCE7',
      200: '#BBF7D0',
      300: '#86EFAC',
      400: '#4ADE80',
      500: Colors.success,
      600: '#16A34A',
      700: '#15803D',
      800: '#166534',
      900: '#14532D',
      950: '#052E16',
    },
    warning: {
      50: '#FFFBEB',
      100: '#FEF3C7',
      200: '#FDE68A',
      300: '#FCD34D',
      400: '#FBBF24',
      500: Colors.warning,
      600: '#D97706',
      700: '#B45309',
      800: '#92400E',
      900: '#78350F',
      950: '#451A03',
    },
    error: {
      50: '#FEF2F2',
      100: '#FEE2E2',
      200: '#FECACA',
      300: '#FCA5A5',
      400: '#F87171',
      500: Colors.error,
      600: '#DC2626',
      700: '#B91C1C',
      800: '#991B1B',
      900: '#7F1D1D',
      950: '#450A0A',
    },
    info: {
      50: '#EFF6FF',
      100: '#DBEAFE',
      200: '#BFDBFE',
      300: '#93C5FD',
      400: '#60A5FA',
      500: Colors.info,
      600: '#2563EB',
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A',
      950: '#172554',
    },
  },

  // Background colors
  background: {
    primary: Colors.white,
    secondary: Colors.gray50,
    tertiary: Colors.gray100,
    dark: '#0A0A0A',
    'dark-secondary': '#171717',
    'dark-tertiary': '#262626',
  },

  // Text colors
  text: {
    primary: '#0A0A0A',
    secondary: '#525252',
    tertiary: '#737373',
    inverse: Colors.white,
    'inverse-secondary': '#D4D4D4',
    'inverse-tertiary': '#A3A3A3',
  },

  // Border colors
  border: {
    primary: '#E5E5E5',
    secondary: '#D4D4D4',
    tertiary: '#A3A3A3',
    dark: '#262626',
    'dark-secondary': '#404040',
    'dark-tertiary': '#525252',
  },

  // Glass morphism colors
  glass: {
    light: 'rgba(255, 255, 255, 0.8)',
    medium: 'rgba(255, 255, 255, 0.6)',
    dark: 'rgba(255, 255, 255, 0.4)',
    overlay: 'rgba(0, 0, 0, 0.5)',
    'dark-overlay': 'rgba(0, 0, 0, 0.7)',
  },
};

export const typography = {
  // Font families
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    serif: ['Georgia', 'serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },

  // Font sizes (px for React Native)
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
    '7xl': 72,
    '8xl': 96,
    '9xl': 128,
  },

  // Font weights
  fontWeight: {
    thin: '100',
    extralight: '200',
    light: '300',
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
    black: '900',
  },

  // Line heights
  lineHeight: {
    none: 1,
    tight: 1.25,
    snug: 1.375,
    normal: 1.5,
    relaxed: 1.625,
    loose: 2,
  },

  // Letter spacing
  letterSpacing: {
    tighter: -0.5,
    tight: -0.25,
    normal: 0,
    wide: 0.25,
    wider: 0.5,
    widest: 1,
  },
};

export const spacing = {
  0: 0,
  px: 1,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  2.5: 10,
  3: 12,
  3.5: 14,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  11: 44,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
  28: 112,
  32: 128,
  36: 144,
  40: 160,
  44: 176,
  48: 192,
  52: 208,
  56: 224,
  60: 240,
  64: 256,
  72: 288,
  80: 320,
  96: 384,
};

export const borderRadius = {
  none: 0,
  sm: 2,
  base: 4,
  md: 6,
  lg: 8,
  xl: 12,
  '2xl': 16,
  '3xl': 24,
  full: 9999,
};

export const shadows = {
  none: {
    boxShadow: 'none',
    elevation: 0,
  },
  sm: {
    boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.05)',
    elevation: 1,
  },
  base: {
    boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  md: {
    boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
    elevation: 4,
  },
  lg: {
    boxShadow: '0px 10px 15px rgba(0, 0, 0, 0.1)',
    elevation: 8,
  },
  xl: {
    boxShadow: '0px 20px 25px rgba(0, 0, 0, 0.1)',
    elevation: 12,
  },
  '2xl': {
    boxShadow: '0px 25px 50px rgba(0, 0, 0, 0.25)',
    elevation: 16,
  },
  glow: {
    boxShadow: '0px 0px 20px rgba(235, 94, 40, 0.3)',
    elevation: 10,
  },
  'glow-lg': {
    boxShadow: '0px 0px 40px rgba(235, 94, 40, 0.4)',
    elevation: 15,
  },
};

export const animation = {
  // Durations (ms)
  duration: {
    instant: 0,
    fast: 150,
    normal: 300,
    slow: 500,
    slower: 700,
  },

  // Easing functions (React Native compatible)
  easing: {
    linear: 'linear',
    ease: 'ease',
    'ease-in': 'ease-in',
    'ease-out': 'ease-out',
    'ease-in-out': 'ease-in-out',
    bounce: 'spring',
  },
};

export const layout = {
  // Screen breakpoints
  screen: {
    sm: 640,
    md: 768,
    lg: 1024,
    xl: 1280,
    '2xl': 1536,
  },

  // Component heights
  header: {
    mobile: 64,
    desktop: 80,
  },

  sidebar: {
    mobile: '100%',
    desktop: 280,
  },

  // Touch targets (minimum 44px for accessibility)
  touchTarget: {
    min: 44,
    sm: 48,
    md: 52,
    lg: 56,
  },

  // Grid system
  grid: {
    columns: 12,
    gutter: 16,
    maxWidth: {
      mobile: 428, // iPhone Pro Max
      tablet: 1024,
      desktop: 1440,
    },
  },

  // Card layouts
  card: {
    small: {
      width: 150,
      height: 200,
    },
    medium: {
      width: 280,
      height: 320,
    },
    large: {
      width: 320,
      height: 380,
    },
  },
};

export const zIndex = {
  hide: -1,
  auto: 'auto',
  base: 0,
  docked: 10,
  dropdown: 1000,
  sticky: 1100,
  banner: 1200,
  overlay: 1300,
  modal: 1400,
  popover: 1500,
  skipLink: 1600,
  toast: 1700,
  tooltip: 1800,
};

// Accessibility constants
export const accessibility = {
  // Minimum touch target sizes
  touchTarget: {
    min: 44,
    recommended: 48,
  },

  // Color contrast ratios (WCAG AA)
  contrast: {
    normal: 4.5,
    large: 3.0,
  },

  // Focus indicator
  focus: {
    ringSize: 2,
    ringColor: colors.primary[500],
    ringOffset: 2,
  },
};

// Platform-specific adjustments
export const platform = {
  ios: {
    statusBar: {
      light: 'light-content',
      dark: 'dark-content',
    },
    safeArea: {
      top: 44, // Notch area
      bottom: 34, // Home indicator
    },
  },
  android: {
    statusBar: {
      light: 'light-content',
      dark: 'dark-content',
    },
    safeArea: {
      top: 24, // Status bar
      bottom: 0,
    },
  },
};

// Export all tokens as a single object
export const designTokens = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animation,
  layout,
  zIndex,
  accessibility,
  platform,
};

export default designTokens;
