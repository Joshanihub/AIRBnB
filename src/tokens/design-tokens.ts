/**
 * Mira Design System Tokens
 * Modern, accessible, and consistent design tokens for web and mobile
 * Maintaining strict brand consistency with Mira's theme
 */

export const colors = {
  // Mira Brand Colors (exact specifications from prompt)
  primary: {
    50: '#FFE4EA', // Primary Light
    100: '#FFD0DB',
    200: '#FFB3C7',
    300: '#FF8DA8',
    400: '#FF5C7A',
    500: '#FF385C', // Mira Rose - the main brand color
    600: '#E00B41', // Primary Dark
    700: '#C50934',
    800: '#9B0729',
    900: '#72051F',
    950: '#4B0315',
  },

  // Mira Neutral Palette (exact specifications)
  neutral: {
    0: '#FFFFFF', // Background
    50: '#FAFAFA',
    100: '#F7F7F7', // Surface
    200: '#EBEBEB', // Border
    300: '#E5E5E5',
    400: '#D4D4D4',
    500: '#717171', // Muted Text
    600: '#525252',
    700: '#484848', // Body Text
    800: '#222222', // Secondary
    900: '#171717',
    950: '#0A0A0A',
  },

  // Semantic colors (exact specifications)
  semantic: {
    success: {
      50: '#F0FDF4',
      100: '#DCFCE7',
      200: '#BBF7D0',
      300: '#86EFAC',
      400: '#4ADE80',
      500: '#008A05', // Success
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
      500: '#C47D0E', // Warning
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
      500: '#C13515', // Error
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
      500: '#0066CC', // Info
      600: '#2563EB',
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A',
      950: '#172554',
    },
  },

  // Special Mira colors (exact specifications)
  mira: {
    mapAccent: '#FF385C', // Map Accent
    ratingGold: '#FF9E30', // Rating Gold
    verifiedBlue: '#0066FF', // Verified Blue
    superhost: '#FF385C', // Superhost
    premiumGold: '#B7924C', // Premium Gold
    overlay: 'rgba(0,0,0,0.5)', // Overlay
  },

  // Background colors (Mira specifications)
  background: {
    primary: '#FFFFFF', // Background
    secondary: '#F7F7F7', // Surface
    tertiary: '#FAFAFA',
    dark: '#222222',
    'dark-secondary': '#484848',
    'dark-tertiary': '#171717',
  },

  // Text colors (Mira specifications)
  text: {
    primary: '#222222', // Secondary
    secondary: '#484848', // Body Text
    tertiary: '#717171', // Muted Text
    inverse: '#FFFFFF',
    'inverse-secondary': '#F7F7F7',
    'inverse-tertiary': '#FAFAFA',
  },

  // Border colors (Mira specifications)
  border: {
    primary: '#EBEBEB', // Border
    secondary: '#E5E5E5',
    tertiary: '#D4D4D4',
    dark: '#717171',
    'dark-secondary': '#484848',
    'dark-tertiary': '#222222',
  },
};

export const typography = {
  // Font families (Mira specifications)
  fontFamily: {
    sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
    serif: ['Georgia', 'serif'],
    mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', 'monospace'],
  },

  // Font sizes (exact Mira specifications)
  fontSize: {
    xs: '0.75rem',    // 12px - Body S, Captions, Badges
    sm: '0.875rem',   // 14px - Body M
    base: '1rem',     // 16px - Body L
    lg: '1.0625rem',  // 17px - H4
    xl: '1.25rem',    // 20px - H3
    '2xl': '1.5rem',  // 24px - H2
    '3xl': '2rem',    // 32px - H1
    '4xl': '3rem',    // 48px - Display
    '5xl': '4rem',    // 64px - Display (larger)
    '6xl': '5rem',    // 80px
    '7xl': '6rem',    // 96px
    '8xl': '7rem',    // 112px
    '9xl': '8rem',    // 128px
  },

  // Font weights (Mira specifications)
  fontWeight: {
    thin: '100',
    extralight: '200',
    light: '300',
    normal: '400',    // Regular
    medium: '500',    // Medium
    semibold: '600',  // Semibold
    bold: '700',      // Bold
    extrabold: '800',
    black: '900',
  },

  // Line heights (Mira specifications)
  lineHeight: {
    none: '1',
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',    // Body text
    relaxed: '1.625',
    loose: '2',
  },

  // Letter spacing
  letterSpacing: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },

  // Text styles (exact Mira specifications)
  textStyle: {
    display: {
      fontSize: '3rem', // 48px - Display
      fontWeight: '700',
      lineHeight: '56px', // 56px
      letterSpacing: '-0.05em',
    },
    'heading-1': {
      fontSize: '2rem', // 32px - H1
      fontWeight: '700',
      lineHeight: '40px', // 40px
      letterSpacing: '-0.025em',
    },
    'heading-2': {
      fontSize: '1.5rem', // 24px - H2
      fontWeight: '700',
      lineHeight: '32px', // 32px
      letterSpacing: '0em',
    },
    'heading-3': {
      fontSize: '1.25rem', // 20px - H3
      fontWeight: '600',
      lineHeight: '28px', // 28px
      letterSpacing: '0em',
    },
    'heading-4': {
      fontSize: '1.0625rem', // 17px - H4
      fontWeight: '600',
      lineHeight: '24px', // 24px
      letterSpacing: '0em',
    },
    'body-large': {
      fontSize: '1rem', // 16px - Body L
      fontWeight: '400',
      lineHeight: '24px', // 24px
      letterSpacing: '0em',
    },
    'body-medium': {
      fontSize: '0.875rem', // 14px - Body M
      fontWeight: '400',
      lineHeight: '20px', // 20px
      letterSpacing: '0em',
    },
    'body-small': {
      fontSize: '0.75rem', // 12px - Body S
      fontWeight: '400',
      lineHeight: '16px', // 16px
      letterSpacing: '0em',
    },
    caption: {
      fontSize: '0.75rem', // 12px - Captions, metadata, timestamps
      fontWeight: '400',
      lineHeight: '16px',
      letterSpacing: '0em',
    },
    label: {
      fontSize: '0.75rem', // 12px - Labels, emphasized text
      fontWeight: '600',
      lineHeight: '16px',
      letterSpacing: '0em',
      textTransform: 'uppercase' as const,
    },
  },
};

export const spacing = {
  // Mira 8px Grid System (exact specifications)
  0: '0',
  px: '1px',
  1: '0.25rem',   // 4px - micro gaps (icon to label)
  2: '0.5rem',    // 8px - tight spacing (list items internal)
  3: '0.75rem',   // 12px - small (tag padding)
  4: '1rem',      // 16px - base unit (card padding mobile, form gaps)
  5: '1.25rem',   // 20px - medium (section gaps mobile)
  6: '1.5rem',    // 24px - large (card padding desktop)
  8: '2rem',      // 32px - section padding
  12: '3rem',     // 48px - major section breaks
  16: '4rem',     // 64px - hero sections
  20: '5rem',     // 80px
  24: '6rem',     // 96px
  32: '8rem',     // 128px
  40: '10rem',    // 160px
  48: '12rem',    // 192px
  56: '14rem',    // 224px
  64: '16rem',    // 256px
  80: '20rem',    // 320px
  96: '24rem',    // 384px
  128: '32rem',   // 512px
  160: '40rem',   // 640px
  192: '48rem',   // 768px
  256: '64rem',   // 1024px
  320: '80rem',   // 1280px
  384: '96rem',   // 1536px
  512: '128rem',  // 2048px
  640: '160rem',  // 2560px
  768: '192rem',  // 3072px
  1024: '256rem', // 4096px
  1280: '320rem', // 5120px
  1536: '384rem', // 6144px
  2048: '512rem', // 8192px
  2560: '640rem', // 10240px
  3072: '768rem', // 12288px
  4096: '1024rem', // 16384px
  5120: '1280rem', // 20480px
  6144: '1536rem', // 24576px
  8192: '2048rem', // 32768px
  12288: '3072rem', // 49152px
  16384: '4096rem', // 65536px
};

export const borderRadius = {
  none: '0',
  sm: '0.125rem',   // 2px
  base: '0.25rem',  // 4px
  md: '0.375rem',   // 6px
  lg: '0.5rem',     // 8px
  xl: '0.75rem',    // 12px
  '2xl': '1rem',    // 16px
  '3xl': '1.5rem',  // 24px
  full: '9999px',
};

export const shadows = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
  glow: '0 0 20px rgba(249, 115, 22, 0.3)',
  'glow-lg': '0 0 40px rgba(249, 115, 22, 0.4)',
};

export const animation = {
  // Durations
  duration: {
    instant: '0ms',
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
    slower: '700ms',
  },

  // Timing functions
  easing: {
    linear: 'linear',
    ease: 'ease',
    'ease-in': 'ease-in',
    'ease-out': 'ease-out',
    'ease-in-out': 'ease-in-out',
    'bounce': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  },

  // Keyframes
  keyframes: {
    fadeIn: {
      from: { opacity: '0' },
      to: { opacity: '1' },
    },
    fadeOut: {
      from: { opacity: '1' },
      to: { opacity: '0' },
    },
    slideInUp: {
      from: { transform: 'translateY(100%)' },
      to: { transform: 'translateY(0)' },
    },
    slideInDown: {
      from: { transform: 'translateY(-100%)' },
      to: { transform: 'translateY(0)' },
    },
    slideInLeft: {
      from: { transform: 'translateX(-100%)' },
      to: { transform: 'translateX(0)' },
    },
    slideInRight: {
      from: { transform: 'translateX(100%)' },
      to: { transform: 'translateX(0)' },
    },
    scaleIn: {
      from: { transform: 'scale(0.8)', opacity: '0' },
      to: { transform: 'scale(1)', opacity: '1' },
    },
    pulse: {
      '0%, 100%': { opacity: '1' },
      '50%': { opacity: '0.5' },
    },
    spin: {
      from: { transform: 'rotate(0deg)' },
      to: { transform: 'rotate(360deg)' },
    },
    bounce: {
      '0%, 100%': { transform: 'translateY(-25%)', animationTimingFunction: 'cubic-bezier(0.8, 0, 1, 1)' },
      '50%': { transform: 'translateY(0)', animationTimingFunction: 'cubic-bezier(0, 0, 0.2, 1)' },
    },
  },
};

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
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

export const layout = {
  container: {
    center: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
    fluid: 'w-full',
    narrow: 'max-w-4xl mx-auto px-4 sm:px-6 lg:px-8',
    wide: 'max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8',
  },
  header: {
    height: {
      mobile: '64px',
      desktop: '80px',
    },
  },
  sidebar: {
    width: {
      mobile: '100%',
      desktop: '280px',
    },
  },
};

export const accessibility = {
  focus: {
    ring: 'focus:outline-none focus:ring-2 focus:ring-offset-2',
    ringOffset: 'focus:ring-offset-2',
    visible: 'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500',
  },
  screenReader: {
    only: 'sr-only',
    hidden: 'not-sr-only',
  },
  reducedMotion: 'motion-reduce:transition-none motion-reduce:animation-none',
};

// Export all tokens as a single object for easy consumption
export const designTokens = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animation,
  breakpoints,
  zIndex,
  layout,
  accessibility,
};

export default designTokens;
