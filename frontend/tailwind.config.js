/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0F172A',
          blue: '#2563EB',
          teal: '#0D9488',
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          text: '#1E293B',
          muted: '#64748B',
          success: '#16A34A',
          warning: '#F59E0B',
          emergency: '#DC2626',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
