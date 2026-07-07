/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ============================================
        // MIRA DESIGN TOKENS — THE ONLY COLOR SOURCE
        // ============================================
        
        // BRAND
        brand: {
          DEFAULT:  '#FF5A1F',
          dark:     '#E04A0F',
          light:    '#FF7A45',
          secondary: '#1A1A2E',
          accent:   '#FFD700',
          50:       '#FFF3EE',
          100:      '#FFE6D9',
          200:      '#FFCDB3',
          300:      '#FFB48E',
          400:      '#FF8A59',
          500:      '#FF5A1F',
          600:      '#E64D18',
          700:      '#CC4010',
          800:      '#B33308',
          900:      '#992800',
          950:      '#7A1F00',
        },

        // SURFACE SCALE
        surface: {
          DEFAULT:  '#F8F9FA',
          50:       '#FFFFFF',
          100:      '#F8F9FA',
          200:      '#F1F3F5',
          300:      '#E9ECEF',
          400:      '#DEE2E6',
          500:      '#CED4DA',
          600:      '#ADB5BD',
          700:      '#868E96',
          800:      '#495057',
          900:      '#343A40',
          950:      '#212529',
        },

        // DARK / NAVY
        dark: {
          DEFAULT:  '#1A1A2E',
          navy:     '#1A1A2E',
          charcoal: '#16213E',
          deep:     '#0F0F1E',
        },

        // GOLD
        gold: {
          DEFAULT: '#FFD700',
          muted:   '#F5C518',
          dark:    '#E6B800',
        },
        
        // NEUTRALS (THE BACKBONE)
        gray: {
          900: '#222222',
          700: '#484848',
          500: '#717171',
          400: '#9B9B9B',
          300: '#C8C8C8',
          200: '#EBEBEB',
          100: '#F5F5F5',
          50:  '#FAFAFA',
        },
        black:  '#111111',
        white:  '#FFFFFF',
        
        // SEMANTIC COLORS
        success: {
          DEFAULT: '#0A7B3E',
          dark:    '#065C2D',
          surface: '#E6F5EC',
          border:  '#A3D9B8',
        },
        warning: {
          DEFAULT: '#92550A',
          dark:    '#6B3C07',
          surface: '#FDF3E3',
          border:  '#F5C97A',
        },
        error: {
          DEFAULT: '#B91C1C',
          dark:    '#991B1B',
          surface: '#FEF2F2',
          border:    '#FCA5A5',
        },
        info: {
          DEFAULT: '#3B82F6',
          dark:    '#1D4ED8',
          surface: '#DBEAFE',
          border:  '#BFDBFE',
        },
        
        // SPECIAL PURPOSE
        rating:   '#E05C00',
        verified: '#0055CC',
        premium:  '#92601A',
        superhost: '#EB5E28',
        eco:      '#166534',
        
        // LEGACY BNB TOKENS (for backward compatibility)
        bnb: {
          cream: '#FFFFFF',
          silver: '#717171',
          accent: '#FF5A1F',
          dark: '#1A1A1A',
          glass: '#2A2A2A',
          neutral: {
            0: '#FFFFFF',
            50: '#FAFAFA',
            100: '#F7F7F7',
            200: '#EBEBEB',
            300: '#E5E5E5',
            400: '#D4D4D4',
            500: '#717171',
            600: '#525252',
            700: '#484848',
            800: '#222222',
            900: '#171717',
            950: '#0A0A0A',
          },
          text: {
            primary: '#FFFFFF',
            secondary: '#F5F5F5',
            muted: '#E0E0E0',
            disabled: '#B0B0B0',
            'on-light': '#222222',
            'muted-on-light': '#666666',
          },
        },
        // Standard Tailwind colors (aligned with BNB)
        primary: {
          50: '#FFF8F5',
          100: '#FFECE5',
          200: '#FFD1BF',
          300: '#FFB193',
          400: '#FF8A5E',
          500: '#FF5A1F',
          600: '#E04A0F',
          700: '#B83500',
          800: '#8F2700',
          900: '#661A00',
          950: '#3D0D00',
        },
        neutral: {
          0: '#FFFFFF',
          50: '#FAFAFA',
          100: '#F7F7F7',
          200: '#EBEBEB',
          300: '#E5E5E5',
          400: '#D4D4D4',
          500: '#717171',
          600: '#525252',
          700: '#484848',
          800: '#222222',
          900: '#171717',
          950: '#0A0A0A',
        },
      },
      borderRadius: {
        'bnb': '12px',
        'none': '0',
        'sm': '0.125rem',
        'base': '0.25rem',
        'md': '0.375rem',
        'lg': '0.5rem',
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        'full': '9999px',
      },
      boxShadow: {
        'premium': '0 6px 16px rgba(0,0,0,0.12)',
        'floating': '0 16px 32px rgba(0,0,0,0.15)',
        'none': 'none',
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'base': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'xl': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        'inner': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
        'glow': '0 0 20px rgba(249, 115, 22, 0.3)',
        'glow-lg': '0 0 40px rgba(249, 115, 22, 0.4)',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        serif: ['Georgia', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'Monaco', 'monospace'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl': ['2.25rem', { lineHeight: '2.5rem' }],
        '5xl': ['3rem', { lineHeight: '1' }],
        '6xl': ['3.75rem', { lineHeight: '1' }],
        '7xl': ['4.5rem', { lineHeight: '1' }],
        '8xl': ['6rem', { lineHeight: '1' }],
        '9xl': ['8rem', { lineHeight: '1' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
        '144': '36rem',
      },
      animation: {
        'skeleton': 'skeleton 1.5s ease-in-out infinite',
        'fade-in': 'fadeIn 300ms ease-in-out',
        'fade-out': 'fadeOut 300ms ease-in-out',
        'slide-in-up': 'slideInUp 300ms ease-out',
        'slide-in-down': 'slideInDown 300ms ease-out',
        'slide-in-left': 'slideInLeft 300ms ease-out',
        'slide-in-right': 'slideInRight 300ms ease-out',
        'scale-in': 'scaleIn 300ms ease-out',
        'pulse': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin': 'spin 1s linear infinite',
        'bounce': 'bounce 1s infinite',
        'spin-slow': 'spin 2s linear infinite',
      },
      keyframes: {
        skeleton: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.55' },
        },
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
        bounce: {
          '0%, 100%': { transform: 'translateY(-25%)', animationTimingFunction: 'cubic-bezier(0.8, 0, 1, 1)' },
          '50%': { transform: 'translateY(0)', animationTimingFunction: 'cubic-bezier(0, 0, 0.2, 1)' },
        },
      },
      zIndex: {
        'hide': -1,
        'auto': 'auto',
        'base': 0,
        'docked': 10,
        'dropdown': 1000,
        'sticky': 1100,
        'banner': 1200,
        'overlay': 1300,
        'modal': 1400,
        'popover': 1500,
        'skipLink': 1600,
        'toast': 1700,
        'tooltip': 1800,
      },
    },
  },
  plugins: [],
}
