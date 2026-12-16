/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          cream: '#F7F5F0',
          ivory: '#FAF8F5',
          surface: '#F2EFEB',
          charcoal: '#1A1A1A',
          dark: '#111827',
          muted: '#6B7280',
          gold: '#C98B32',
          goldLight: '#E6A756',
          goldDark: '#A3681D',
          whatsapp: '#25D366',
          whatsappDark: '#128C7E',
        },
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'serif'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
