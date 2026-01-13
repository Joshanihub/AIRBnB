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
        'bnb-cream': '#FFFCF2',
        'bnb-silver': '#CCC5B9',
        'bnb-accent': '#EB5E28',
        'bnb-dark': '#252422',
        'bnb-glass': '#403D39',
      },
    },
  },
  plugins: [],
}
