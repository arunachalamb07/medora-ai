/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#040B1A',
          900: '#07142B',
          800: '#0C2146',
          700: '#133163',
        },
        medcyan: {
          400: '#22D3EE',
          500: '#06B6D4',
          600: '#0891B2',
        },
        medteal: {
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0D9488',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px -6px rgba(7, 20, 43, 0.08)',
        glow: '0 0 32px -4px rgba(6, 182, 212, 0.35)',
      },
    },
  },
  plugins: [],
};
