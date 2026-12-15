/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#174B35',
          50: '#EEF5F1',
          100: '#D5E7DC',
          200: '#AED0BC',
          300: '#7FB396',
          400: '#4F926E',
          500: '#2E7250',
          600: '#174B35',
          700: '#123B2A',
          800: '#0D2C1F',
          900: '#081D14',
        },
        sage: {
          DEFAULT: '#8FAF8F',
          light: '#B6CCB6',
          muted: '#6C8F6C',
        },
        lime: {
          fresh: '#C4E86B',
          soft: '#D9F19C',
          dark: '#9CC43E',
        },
        ivory: {
          DEFAULT: '#F7F8F1',
          warm: '#EFF2E4',
          border: '#E2E7D5',
        },
        charcoal: {
          DEFAULT: '#202B24',
          muted: '#4B5950',
          subtle: '#6E7C73',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', '"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 10px 30px -10px rgba(23, 75, 53, 0.08)',
        'card': '0 4px 20px -2px rgba(23, 75, 53, 0.05), 0 1px 4px -1px rgba(32, 43, 36, 0.04)',
        'elevated': '0 20px 45px -15px rgba(23, 75, 53, 0.14)',
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 7s ease-in-out 1.5s infinite',
        'fade-up': 'fadeUp 0.6s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
