/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f6fa',
          100: '#dbe9f2',
          200: '#b9d4e6',
          300: '#8bb6d3',
          400: '#5b94bd',
          500: '#3a78a6',
          600: '#2a6d9f',
          700: '#1a4d6f',
          800: '#163e59',
          900: '#102d42',
        },
        accent: {
          50: '#f3faea',
          100: '#e2f3cd',
          200: '#c8e89e',
          300: '#a8d869',
          400: '#8fc54a',
          500: '#7fb842',
          600: '#6fa035',
          700: '#577e2c',
          800: '#476428',
          900: '#3c5424',
        },
        ink: {
          DEFAULT: '#0f172a',
          muted: '#475569',
          subtle: '#94a3b8',
        },
        surface: {
          DEFAULT: '#ffffff',
          muted: '#f8fafc',
          subtle: '#f1f5f9',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
        display: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        xl2: '1rem',
      },
      boxShadow: {
        card: '0 1px 3px rgba(15,23,42,0.05), 0 8px 24px -12px rgba(15,23,42,0.12)',
        elevated: '0 4px 12px -2px rgba(15,23,42,0.08), 0 20px 40px -16px rgba(15,23,42,0.18)',
        ring: '0 0 0 4px rgba(127,184,66,0.18)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        'fade-up': 'fade-up 320ms ease-out both',
      },
    },
  },
  plugins: [],
};
