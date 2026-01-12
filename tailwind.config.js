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
        primary: '#FFFCF2',
        secondary: '#CCC5B9',
        accent: '#EB5E28',
        dark: '#252422',
        'text-main': '#403D39',
      },
      backgroundColor: {
        primary: '#FFFCF2',
        secondary: '#CCC5B9',
        accent: '#EB5E28',
        dark: '#252422',
      },
      textColor: {
        'text-main': '#403D39',
      },
    },
  },
  plugins: [],
}
