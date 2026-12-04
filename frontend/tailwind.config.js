/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        zoho: {
          canvas: '#F8F9FB',
          cool: '#F3F5F9',
          surface: '#FFFFFF',
          ink: '#010101',
          text: '#333333',
          muted: '#5C626E',
          red: '#F0483E',
          redDark: '#D93B32',
          brandRed: '#E42527',
          yellow: '#FED600',
          yellowDark: '#F2C900',
          blue: '#056CB8',
          blueVivid: '#0067FF',
          blueTint: '#E0EDFD',
          green: '#089949',
          border: '#E3E6EC',
          footer: '#0B0D17',
        },
        brand: {
          navy: '#010101',
          blue: '#056CB8',
          teal: '#089949',
          bg: '#F8F9FB',
          surface: '#FFFFFF',
          text: '#333333',
          muted: '#5C626E',
          success: '#089949',
          warning: '#FED600',
          emergency: '#E42527',
          border: '#E3E6EC',
        },
      },
      fontFamily: {
        sans: ['"Zoho Puvi"', '"DM Sans"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        heading: ['"Zoho Puvi"', '"Plus Jakarta Sans"', '"DM Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      boxShadow: {
        'zoho-card': '0 10px 30px rgba(11, 13, 23, 0.06)',
        'zoho-float': '0 18px 45px rgba(11, 13, 23, 0.08)',
        'zoho-red': '0 4px 12px rgba(240, 72, 62, 0.25)',
      },
    },
  },
  plugins: [],
};
