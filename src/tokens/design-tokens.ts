/**
 * Mira Design System Tokens
 * Modern, accessible, and consistent design tokens for web and mobile
 * Maintaining strict brand consistency with Mira's theme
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

  // Secondary brand colors (complementary to Mira theme)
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

  // Semantic colors (complementary to Mira theme)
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

  // Glass morphism colors (Mira theme)
  glass: {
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

  // Legacy Mira colors (for backward compatibility)
  mira: {
    cream: '#FFFCF2',
    silver: '#CCC5B9',
    accent: '#EB5E28',
    dark: '#252422',
    glass: '#403D39',
  },
};

export const typography = {
  // Font families
  fontFamily: {
    sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
    serif: ['Georgia', 'serif'],
    mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', 'monospace'],
  },

  // Font sizes (rem units)
  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem', // 36px
    '5xl': '3rem',    // 48px
    '6xl': '3.75rem', // 60px
    '7xl': '4.5rem',  // 72px
    '8xl': '6rem',    // 96px
    '9xl': '8rem',    // 128px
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
    none: '1',
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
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

  // Text styles (defined inline to avoid circular references)
  textStyle: {
    'display-1': {
      fontSize: '3.75rem', // 60px
      fontWeight: '900',
      lineHeight: '1',
      letterSpacing: '-0.05em',
    },
    'display-2': {
      fontSize: '3rem', // 48px
      fontWeight: '900',
      lineHeight: '1',
      letterSpacing: '-0.05em',
    },
    'heading-1': {
      fontSize: '2.25rem', // 36px
      fontWeight: '700',
      lineHeight: '1.25',
      letterSpacing: '-0.025em',
    },
    'heading-2': {
      fontSize: '1.875rem', // 30px
      fontWeight: '700',
      lineHeight: '1.375',
      letterSpacing: '0em',
    },
    'heading-3': {
      fontSize: '1.5rem', // 24px
      fontWeight: '600',
      lineHeight: '1.375',
      letterSpacing: '0em',
    },
    'heading-4': {
      fontSize: '1.25rem', // 20px
      fontWeight: '600',
      lineHeight: '1.5',
      letterSpacing: '0em',
    },
    'body-lg': {
      fontSize: '1.125rem', // 18px
      fontWeight: '400',
      lineHeight: '1.5',
      letterSpacing: '0em',
    },
    'body': {
      fontSize: '1rem', // 16px
      fontWeight: '400',
      lineHeight: '1.5',
      letterSpacing: '0em',
    },
    'body-sm': {
      fontSize: '0.875rem', // 14px
      fontWeight: '400',
      lineHeight: '1.5',
      letterSpacing: '0em',
    },
    'caption': {
      fontSize: '0.75rem', // 12px
      fontWeight: '500',
      lineHeight: '1.5',
      letterSpacing: '0.025em',
    },
    'label': {
      fontSize: '0.75rem', // 12px
      fontWeight: '600',
      lineHeight: '1.5',
      letterSpacing: '0.1em',
      textTransform: 'uppercase' as const,
    },
  },
};

export const spacing = {
  0: '0',
  px: '1px',
  0.5: '0.125rem',  // 2px
  1: '0.25rem',     // 4px
  1.5: '0.375rem',  // 6px
  2: '0.5rem',      // 8px
  2.5: '0.625rem',  // 10px
  3: '0.75rem',     // 12px
  3.5: '0.875rem',  // 14px
  4: '1rem',        // 16px
  5: '1.25rem',     // 20px
  6: '1.5rem',      // 24px
  7: '1.75rem',     // 28px
  8: '2rem',        // 32px
  9: '2.25rem',     // 36px
  10: '2.5rem',     // 40px
  11: '2.75rem',    // 44px
  12: '3rem',       // 48px
  14: '3.5rem',     // 56px
  16: '4rem',       // 64px
  20: '5rem',       // 80px
  24: '6rem',       // 96px
  28: '7rem',       // 112px
  32: '8rem',       // 128px
  36: '9rem',       // 144px
  40: '10rem',      // 160px
  44: '11rem',      // 176px
  48: '12rem',      // 192px
  52: '13rem',      // 208px
  56: '14rem',      // 224px
  60: '15rem',      // 240px
  64: '16rem',      // 256px
  72: '18rem',      // 288px
  80: '20rem',      // 320px
  96: '24rem',      // 384px,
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
