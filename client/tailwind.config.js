/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#141414',
          soft: '#2b2a28',
          muted: '#716d66',
        },
        paper: {
          DEFAULT: '#fbf9f5',
          50: '#fdfcf9',
          100: '#f5f0e8',
          200: '#ece4d7',
          300: '#ded2c0',
        },
        accent: {
          DEFAULT: '#c9a87c',
          dark: '#9f7f51',
          light: '#efe4d3',
        },
        blush: '#f6e7df',
        sky: '#e2edf2',
        sage: '#e6eade',
        cream: '#f4ead9',
        danger: '#b3261e',
        success: '#2f6b4f',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Syne', 'Inter', 'ui-sans-serif', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 24px 60px -36px rgba(20, 20, 20, 0.35)',
        card: '0 16px 40px -28px rgba(20, 20, 20, 0.4)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.75rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(-12px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        'fade-in': 'fade-in 0.4s ease-out both',
        'slide-in': 'slide-in 0.35s ease-out both',
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
};
