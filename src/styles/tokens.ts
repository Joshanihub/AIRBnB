/**
 * Hearth Design System Tokens
 * 
 * Centralized design tokens for consistent branding across the platform.
 * These tokens should be used instead of hardcoded color values.
 */

export const colors = {
  // Hearth Brand Colors
  brand: {
    primary: '#FF5A1F',
    primaryDark: '#E04A0F',
    primaryDeeper: '#B83500',
    primaryLight: '#FFE6D6',
    primaryLighter: '#FFF7F2',
  },

  // Neutral Palette
  neutral: {
    black: '#111111',
    gray900: '#222222',
    gray700: '#484848',
    gray500: '#717171',
    gray400: '#9B9B9B',
    gray300: '#C8C8C8',
    gray200: '#EBEBEB',
    gray100: '#F5F5F5',
    gray50: '#FAFAFA',
    white: '#FFFFFF',
  },

  // Semantic Colors
  semantic: {
    success: '#0A7B3E',
    successDark: '#065C2D',
    successSurface: '#E6F5EC',
    successBorder: '#A3D9B8',
    
    warning: '#92550A',
    warningDark: '#6B3C07',
    warningSurface: '#FDF3E3',
    warningBorder: '#F5C97A',
    
    error: '#B91C1C',
    errorDark: '#991B1B',
    errorSurface: '#FEF2F2',
    errorBorder: '#FCA5A5',
    
    info: '#1D4ED8',
    infoDark: '#1E3A8A',
    infoSurface: '#EFF6FF',
    infoBorder: '#BFDBFE',
  },

  // Special Purpose
  special: {
    rating: '#E05C00',
    verified: '#0055CC',
    premium: '#92601A',
    superhost: '#FF5A1F',
    eco: '#166534',
  },
};

export const typography = {
  fontFamily: {
    sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
    display: ['Sora', 'Plus Jakarta Sans', 'Inter', 'sans-serif'],
    serif: ['Georgia', 'serif'],
    mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', 'monospace'],
  },

  fontSize: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem', // 30px
    '4xl': '2.25rem',  // 36px
    '5xl': '3rem',     // 48px
    '6xl': '3.75rem',  // 60px
  },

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

  lineHeight: {
    none: '1',
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2',
  },
};

export const spacing = {
  // 8px Grid System
  0: '0',
  px: '1px',
  0.5: '0.125rem',   // 2px
  1: '0.25rem',      // 4px
  1.5: '0.375rem',   // 6px
  2: '0.5rem',       // 8px
  2.5: '0.625rem',   // 10px
  3: '0.75rem',      // 12px
  3.5: '0.875rem',   // 14px
  4: '1rem',         // 16px
  5: '1.25rem',      // 20px
  6: '1.5rem',       // 24px
  7: '1.75rem',      // 28px
  8: '2rem',         // 32px
  9: '2.25rem',      // 36px
  10: '2.5rem',      // 40px
  11: '2.75rem',     // 44px
  12: '3rem',        // 48px
  14: '3.5rem',      // 56px
  16: '4rem',        // 64px
  20: '5rem',        // 80px
  24: '6rem',        // 96px
  28: '7rem',        // 112px
  32: '8rem',        // 128px
  36: '9rem',        // 144px
  40: '10rem',       // 160px
  44: '11rem',       // 176px
  48: '12rem',       // 192px
  52: '13rem',       // 208px
  56: '14rem',       // 224px
  60: '15rem',       // 240px
  64: '16rem',       // 256px
  72: '18rem',       // 288px
  80: '20rem',       // 320px
  96: '24rem',       // 384px
};

export const borderRadius = {
  none: '0',
  sm: '0.125rem',    // 2px
  base: '0.25rem',   // 4px
  md: '0.375rem',    // 6px
  lg: '0.5rem',      // 8px
  xl: '0.75rem',     // 12px
  '2xl': '1rem',     // 16px
  '3xl': '1.5rem',   // 24px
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
  premium: '0 6px 16px rgba(0,0,0,0.12)',
  floating: '0 16px 32px rgba(0,0,0,0.15)',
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

/**
 * Get a brand color value
 * @param variant - The color variant (primary, primaryDark, etc.)
 */
export function getBrandColor(variant: keyof typeof colors.brand = 'primary'): string {
  return colors.brand[variant];
}

/**
 * Get a neutral color value
 * @param variant - The neutral variant (gray500, etc.)
 */
export function getNeutralColor(variant: keyof typeof colors.neutral): string {
  return colors.neutral[variant];
}

/**
 * Get a semantic color value
 * @param variant - The semantic variant (success, error, etc.)
 */
export function getSemanticColor(variant: keyof typeof colors.semantic): string {
  return colors.semantic[variant];
}
