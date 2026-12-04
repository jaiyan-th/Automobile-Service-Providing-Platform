/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        rc: {
          bg: '#F7F8F5',
          card: '#F6F8EA',
          accent: '#E7FE54',
          accentDark: '#7C8A1B',
          ink: '#282828',
          inkDark: '#1F1F1F',
          inkDarker: '#171717',
          nearBlack: '#050807',
          footer: '#09090B',
          footerBorder: '#18181B',
          gray1: '#636363',
          gray2: '#757575',
          gray3: '#A5A5A5',
          border: '#E3E3E3',
          btnBorder: '#B9B9B9',
        },
        brand: {
          navy: '#171717',
          blue: '#1F1F1F',
          teal: '#7C8A1B',
          bg: '#F7F8F5',
          surface: '#FFFFFF',
          text: '#282828',
          muted: '#636363',
          success: '#16A34A',
          warning: '#E7FE54',
          emergency: '#DC2626',
          border: '#E3E3E3',
        },
      },
      fontFamily: {
        sans: ['"Urbanist"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        heading: ['"Urbanist"', '"Segoe UI"', 'system-ui', 'sans-serif'],
        poppins: ['"Poppins"', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'rc-card': '0 8px 28px rgba(5, 8, 7, 0.06)',
        'rc-float': '0 16px 40px rgba(5, 8, 7, 0.12)',
      },
    },
  },
  plugins: [],
};
