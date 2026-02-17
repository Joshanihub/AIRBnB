/**
 * Mira Mobile Design System Tokens
 * Adapted from web design tokens for React Native compatibility
 * Maintains brand consistency while optimizing for mobile platforms
 */

export const colors = {
  // Mira Brand Colors (maintaining existing theme)
  primary: {
    50: '#FFF7ED',
    100: '#FFEDD5',
    200: '#FED7AA',
    300: '#FDBA74',
    400: '#FB923C',
    500: '#EB5E28', // Mira accent color
    600: '#EA580C',
    700: '#C2410C',
    800: '#9A3412',
    900: '#7C2D12',
    950: '#431407',
  },

  // Secondary brand colors
  secondary: {
    50: '#F0FDFA',
    100: '#CCFBF1',
    200: '#99F6E4',
    300: '#5EEAD4',
    400: '#2DD4BF',
    500: '#14B8A6',
    600: '#0D9488',
    700: '#0F766E',
    800: '#115E59',
    900: '#134E4A',
    950: '#042F2E',
  },

  // Mira Neutral Palette (aligned with existing colors)
  neutral: {
    0: '#FFFCF2', // Mira cream
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#E5E5E5',
    300: '#D4D4D4',
    400: '#CCC5B9', // Mira silver
    500: '#737373',
    600: '#525252',
    700: '#403D39', // Mira glass
    800: '#252422', // Mira dark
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
      500: '#22C55E',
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
      500: '#F59E0B',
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
      500: '#EF4444',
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
      500: '#3B82F6',
      600: '#2563EB',
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A',
      950: '#172554',
    },
  },

  // Legacy Mira colors (for backward compatibility)
  cream: '#FFFCF2',      // Primary light color
  silver: '#CCC5B9',     // Secondary text color
  accent: '#EB5E28',     // Primary accent color
  dark: '#252422',       // Primary dark background
  glass: '#403D39',      // Glass morphism background

  // Glass morphism colors (Mira theme)
  glassMorphism: {
    light: 'rgba(255, 252, 242, 0.8)', // Using cream
    medium: 'rgba(255, 252, 242, 0.6)',
    dark: 'rgba(255, 252, 242, 0.4)',
    overlay: 'rgba(0, 0, 0, 0.5)',
    'dark-overlay': 'rgba(0, 0, 0, 0.7)',
    background: 'rgba(64, 61, 57, 0.65)', // Mira glass
    border: 'rgba(204, 197, 185, 0.1)', // Using silver
    accentLow: 'rgba(235, 94, 40, 0.1)', // Using accent
    whiteLow: 'rgba(255, 255, 255, 0.05)',
  },

  // Background colors (Mira theme aligned)
  background: {
    primary: '#FFFCF2', // Mira cream
    secondary: '#FAFAFA',
    tertiary: '#F5F5F5',
    dark: '#252422', // Mira dark
    'dark-secondary': '#403D39', // Mira glass
    'dark-tertiary': '#171717',
  },

  // Text colors (Mira theme aligned)
  text: {
    primary: '#252422', // Mira dark
    secondary: '#CCC5B9', // Mira silver
    tertiary: '#737373',
    inverse: '#FFFCF2', // Mira cream
    'inverse-secondary': '#403D39', // Mira glass
    'inverse-tertiary': '#252422', // Mira dark
  },

  // Border colors (Mira theme aligned)
  border: {
    primary: '#E5E5E5',
    secondary: '#D4D4D4',
    tertiary: '#A3A3A3',
    dark: '#403D39', // Mira glass
    'dark-secondary': '#252422', // Mira dark
    'dark-tertiary': '#171717',
  },

  // Functional colors (legacy support)
  success: '#4ade80',
  error: '#f87171',
  info: '#3b82f6',
  warning: '#fbbf24',
};

export const typography = {
  // Font families (React Native compatible)
  fontFamily: {
    sans: ['System', 'San Francisco', 'Helvetica Neue', 'Arial', 'sans-serif'],
    serif: ['Georgia', 'serif'],
    mono: ['Menlo', 'Monaco', 'Courier New', 'monospace'],
  },

  // Font sizes (scaled for mobile)
  fontSize: {
    xs: 12,      // 0.75rem
    sm: 14,      // 0.875rem
    base: 16,    // 1rem
    lg: 18,      // 1.125rem
    xl: 20,      // 1.25rem
    '2xl': 24,   // 1.5rem
    '3xl': 30,   // 1.875rem
    '4xl': 36,   // 2.25rem
    '5xl': 48,   // 3rem
    '6xl': 60,   // 3.75rem
    '7xl': 72,   // 4.5rem
    '8xl': 96,   // 6rem
    '9xl': 128,  // 8rem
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

  // Text styles (mobile optimized)
  textStyle: {
    'display-1': {
      fontSize: typography.fontSize['6xl'],
      fontWeight: typography.fontWeight.black,
      lineHeight: typography.lineHeight.tight,
      letterSpacing: typography.letterSpacing.tighter,
    },
    'display-2': {
      fontSize: typography.fontSize['5xl'],
      fontWeight: typography.fontWeight.black,
      lineHeight: typography.lineHeight.tight,
      letterSpacing: typography.letterSpacing.tighter,
    },
    'heading-1': {
      fontSize: typography.fontSize['4xl'],
      fontWeight: typography.fontWeight.bold,
      lineHeight: typography.lineHeight.tight,
      letterSpacing: typography.letterSpacing.tight,
    },
    'heading-2': {
      fontSize: typography.fontSize['3xl'],
      fontWeight: typography.fontWeight.bold,
      lineHeight: typography.lineHeight.snug,
      letterSpacing: typography.letterSpacing.normal,
    },
    'heading-3': {
      fontSize: typography.fontSize['2xl'],
      fontWeight: typography.fontWeight.semibold,
      lineHeight: typography.lineHeight.snug,
      letterSpacing: typography.letterSpacing.normal,
    },
    'heading-4': {
      fontSize: typography.fontSize.xl,
      fontWeight: typography.fontWeight.semibold,
      lineHeight: typography.lineHeight.normal,
      letterSpacing: typography.letterSpacing.normal,
    },
    'body-lg': {
      fontSize: typography.fontSize.lg,
      fontWeight: typography.fontWeight.normal,
      lineHeight: typography.lineHeight.normal,
      letterSpacing: typography.letterSpacing.normal,
    },
    'body': {
      fontSize: typography.fontSize.base,
      fontWeight: typography.fontWeight.normal,
      lineHeight: typography.lineHeight.normal,
      letterSpacing: typography.letterSpacing.normal,
    },
    'body-sm': {
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.normal,
      lineHeight: typography.lineHeight.normal,
      letterSpacing: typography.letterSpacing.normal,
    },
    'caption': {
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.medium,
      lineHeight: typography.lineHeight.normal,
      letterSpacing: typography.letterSpacing.wide,
    },
    'label': {
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.semibold,
      lineHeight: typography.lineHeight.normal,
      letterSpacing: typography.letterSpacing.widest,
      textTransform: 'uppercase',
    },
  },
};

export const spacing = {
  0: 0,
  px: 1,
  0.5: 2,   // 0.125rem
  1: 4,      // 0.25rem
  1.5: 6,    // 0.375rem
  2: 8,      // 0.5rem
  2.5: 10,   // 0.625rem
  3: 12,     // 0.75rem
  3.5: 14,   // 0.875rem
  4: 16,     // 1rem
  5: 20,     // 1.25rem
  6: 24,     // 1.5rem
  7: 28,     // 1.75rem
  8: 32,     // 2rem
  9: 36,     // 2.25rem
  10: 40,    // 2.5rem
  11: 44,    // 2.75rem
  12: 48,    // 3rem
  14: 56,    // 3.5rem
  16: 64,    // 4rem
  20: 80,    // 5rem
  24: 96,    // 6rem
  28: 112,   // 7rem
  32: 128,   // 8rem
  36: 144,   // 9rem
  40: 160,   // 10rem
  44: 176,   // 11rem
  48: 192,   // 12rem
  52: 208,   // 13rem
  56: 224,   // 14rem
  60: 240,   // 15rem
  64: 256,   // 16rem
  72: 288,   // 18rem
  80: 320,   // 20rem
  96: 384,   // 24rem
};

export const borderRadius = {
  none: 0,
  sm: 2,     // 0.125rem
  base: 4,   // 0.25rem
  md: 6,     // 0.375rem
  lg: 8,     // 0.5rem
  xl: 12,    // 0.75rem
  '2xl': 16, // 1rem
  '3xl': 24, // 1.5rem
  full: 9999,
};

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 25,
    elevation: 12,
  },
  '2xl': {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 25 },
    shadowOpacity: 0.25,
    shadowRadius: 50,
    elevation: 16,
  },
  glow: {
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  'glow-lg': {
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 40,
    elevation: 12,
  },
};

export const animation = {
  // Durations in milliseconds
  duration: {
    instant: 0,
    fast: 150,
    normal: 300,
    slow: 500,
    slower: 700,
  },

  // Easing functions (for React Native Animated API)
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    easeInOut: 'ease-in-out',
    bounce: 'spring', // React Native spring animation
  },

  // Common animation configurations
  presets: {
    fadeIn: {
      duration: animation.duration.normal,
      easing: animation.easing.easeInOut,
    },
    slideIn: {
      duration: animation.duration.slow,
      easing: animation.easing.easeOut,
    },
    scaleIn: {
      duration: animation.duration.normal,
      easing: animation.easing.bounce,
    },
    pulse: {
      duration: animation.duration.slow,
      easing: animation.easing.easeInOut,
    },
  },
};

export const layout = {
  // Screen dimensions (will be calculated dynamically)
  screen: {
    // These will be set at runtime based on Dimensions.get('window')
    width: null,
    height: null,
  },

  // Common layout values
  container: {
    padding: spacing[4],
    margin: spacing[4],
  },

  // Header heights
  header: {
    mobile: 64,
    desktop: 80,
  },

  // Tab bar heights
  tabBar: {
    mobile: 60,
    desktop: 80,
  },

  // Card dimensions
  card: {
    small: { width: 160, height: 200 },
    medium: { width: 200, height: 250 },
    large: { width: '100%', height: 300 },
  },

  // Touch targets (accessibility compliant)
  touchTarget: {
    min: 44, // iOS HIG minimum
    comfortable: 48, // Android Material Design
  },

  // Component heights
  component: {
    button: {
      small: 36,
      medium: 44,
      large: 52,
    },
    input: {
      small: 36,
      medium: 44,
      large: 52,
    },
  },
};

export const accessibility = {
  // Minimum touch targets for accessibility
  touchTarget: {
    min: 44,
    recommended: 48,
  },

  // Color contrast ratios (for reference)
  contrast: {
    aa: 4.5,      // WCAG AA standard
    aaa: 7,       // WCAG AAA standard
    largeText: 3, // WCAG AA for large text
  },

  // Focus indicators (visual feedback)
  focus: {
    ring: {
      width: 2,
      color: colors.primary[500],
      offset: 2,
    },
  },

  // Screen reader announcements
  accessibilityRole: {
    button: 'button',
    link: 'link',
    header: 'header',
    text: 'text',
    image: 'image',
    adjustable: 'adjustable',
    alert: 'alert',
    checkbox: 'checkbox',
    combobox: 'combobox',
    menu: 'menu',
    menubar: 'menubar',
    menuitem: 'menuitem',
    none: 'none',
    radiogroup: 'radiogroup',
    radiobutton: 'radiobutton',
    searchbox: 'searchbox',
    switch: 'switch',
    tab: 'tab',
    tablist: 'tablist',
    tabpanel: 'tabpanel',
    textbox: 'textbox',
    timer: 'timer',
    toolbar: 'toolbar',
    summary: 'summary',
    valueindicator: 'valueindicator',
    keyboardkey: 'keyboardkey',
    navigationbar: 'navigationbar',
    table: 'table',
    cell: 'cell',
    columnheader: 'columnheader',
    rowheader: 'rowheader',
    row: 'row',
    rowgroup: 'rowgroup',
    list: 'list',
    listitem: 'listitem',
    application: 'application',
    banner: 'banner',
    contentinfo: 'contentinfo',
    dialog: 'dialog',
    document: 'document',
    log: 'log',
    marquee: 'marquee',
    math: 'math',
    note: 'note',
    region: 'region',
    status: 'status',
    suggestion: 'suggestion',
    tooltip: 'tooltip',
    group: 'group',
    form: 'form',
    heading: 'heading',
  },

  // Accessibility hints for common actions
  hints: {
    tap: 'Double tap to activate',
    swipe: 'Swipe to navigate',
    adjust: 'Swipe up or down to adjust',
    dismiss: 'Swipe down to dismiss',
    expand: 'Double tap to expand',
    collapse: 'Double tap to collapse',
  },
};

// Platform specific adjustments
export const platform = {
  ios: {
    statusBarHeight: 44, // Notch devices
    safeAreaInset: 34,   // Bottom home indicator
  },
  android: {
    statusBarHeight: 24,
    safeAreaInset: 0,
  },
};

// Export all tokens as a single object for easy consumption
export const designTokens = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animation,
  layout,
  accessibility,
  platform,
};

export default designTokens;
