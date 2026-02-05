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
        brand: {
          primary: '#FF385C',    // Passionate Red (Trust/Energy)
          secondary: '#00A699',  // Calm Teal (Experience/Safety)
          dark: '#222222',       // Premium Black
          gray: '#717171',       // Neutral Subtext
          light: '#F7F7F7',      // Background contrast
        },
        surface: {
          card: '#FFFFFF',
          border: '#DDDDDD',
          hover: '#F8F8F8',
        },
        bnb: {
          cream: '#FFFCF2',
          silver: '#CCC5B9',
          accent: '#EB5E28',
          dark: '#252422',
          glass: '#403D39',
        }
      },
      borderRadius: {
        'bnb': '12px',
      },
      boxShadow: {
        'premium': '0 6px 16px rgba(0,0,0,0.12)',
        'floating': '0 16px 32px rgba(0,0,0,0.15)',
      },
      fontFamily: {
        sans: ['Circular', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
