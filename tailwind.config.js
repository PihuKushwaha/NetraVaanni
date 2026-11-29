/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'Noto Sans Devanagari', 'system-ui', 'sans-serif'],
        hindi: ['Noto Sans Devanagari', 'Poppins', 'sans-serif'],
      },
      colors: {
        ink: { 950: '#050b18', 900: '#0a1426', 800: '#0f1d36', 700: '#172a4a' },
        teal: { 300: '#7ee8dc', 400: '#3fd3c4', 500: '#19b8a9', 600: '#0f9488' },
        sun: { 400: '#ffd84d', 500: '#f6c519' },
      },
      boxShadow: {
        glow: '0 0 40px rgba(63, 211, 196, 0.35)',
        glowsun: '0 0 50px rgba(255, 216, 77, 0.55)',
      },
    },
  },
  plugins: [],
}
