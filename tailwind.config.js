/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cream: '#FFF9F0',
        orange: {
          brand: '#FF6B35',
          dark: '#CC4A1A',
        },
        bailey: {
          blue: '#5BC8F5',
          dark: '#2C3E6B',
          mist: '#EBF7FE',
        },
        omi: {
          sand: '#D4912A',
          dark: '#905A08',
        },
        brand: {
          green: '#4CAF7D',
          pink: '#FF7B7B',
          night: '#1A1A2E',
        },
        sky: {
          brand: '#FF6B3D',
          dark: '#D55430',
          ice: '#5BC8F5',
        },
        slate: {
          ink: '#1A1F3A',
          muted: 'rgba(26,31,58,0.62)',
          border: 'rgba(26,31,58,0.12)',
          surface: '#FFF8F3',
        },
        surface: '#F2F2F2',
        ink: '#1C1C1C',
        muted: '#999999',
        subtle: '#555555',
        silver: '#CCCCCC',
        creamEnd: '#FFF0E0',
        peach: {
          light: '#FFF0E8',
          warm: '#FFF4E0',
        },
        /** App-wide playful surfaces (Duolingo-like) */
        duo: {
          screen: '#FFF9F0',
          surface: '#FFFFFF',
          border: '#E5E5E5',
          link: '#1CB0F6',
          'link-dark': '#1899D6',
          muted: '#777777',
          'muted-light': '#AFAFAF',
          yellow: '#FFE566',
          yellowSoft: '#FFF4D4',
          card: '#FFFCF8',
        },
        success: '#7BC67E',
        warning: '#FFD166',
      },
      fontFamily: {
        fredoka: ['FredokaOne_400Regular'],
        nunito: ['Nunito_700Bold'],
        'nunito-heavy': ['Nunito_800ExtraBold'],
      },
      borderRadius: {
        card: '16px',
        'duo-lg': '20px',
        pill: '999px',
      },
    },
  },
  plugins: [],
};
