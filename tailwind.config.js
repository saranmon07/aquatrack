/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        aqua: {
          primary: '#2196F3',
          dark: '#1565C0',
          light: '#E3F2FD',
          bg: '#F7FBFF',
        },
        ink: {
          main: '#1E293B',
          muted: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(21, 101, 192, 0.06), 0 2px 6px -1px rgba(30, 41, 59, 0.04)',
        card: '0 1px 3px rgba(30, 41, 59, 0.05), 0 6px 16px -4px rgba(33, 150, 243, 0.06)',
      },
    },
  },
  plugins: [],
};
