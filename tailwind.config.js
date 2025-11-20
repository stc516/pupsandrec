/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        sky: {
          brand: '#4ea8ff',
          dark: '#1d6fbf',
        },
        slate: {
          ink: '#0f172a',
          muted: '#475569',
          border: '#e2e8f0',
          surface: '#f8fafc',
        },
        success: '#22c55e',
        warning: '#fbbf24',
      },
      borderRadius: {
        card: '24px',
        pill: '999px',
      },
    },
  },
  plugins: [],
};

