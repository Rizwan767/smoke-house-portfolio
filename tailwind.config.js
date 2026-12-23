/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        smoke: {
          950: '#090a0f',
          900: '#11121a',
          850: '#151722',
          800: '#1d202d',
          700: '#282c3f',
          600: '#3a4059',
          500: '#555d7f',
          400: '#818ba8',
          300: '#b0b8cd',
          200: '#d7dcf0',
          100: '#f1f3fa',
        },
        amber: {
          glow: '#fbbf24',
          brand: '#f59e0b',
          dark: '#d97706',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-gold': '0 0 25px -5px rgba(245, 158, 11, 0.35)',
        'glow-gold-lg': '0 0 35px -5px rgba(245, 158, 11, 0.5)',
        'glow-card': '0 15px 35px -10px rgba(0, 0, 0, 0.8)',
      },
    },
  },
  plugins: [],
}
