/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#FBF1EA',
          deep: '#F5E4D8',
          soft: '#FDF7F1',
        },
        terracotta: {
          light: '#E8907C',
          DEFAULT: '#C4553F',
          dark: '#A03D2C',
        },
        caramel: {
          light: '#F8DDBB',
          DEFAULT: '#F2B36B',
          dark: '#D99A4E',
        },
        espresso: {
          light: '#6B4A3A',
          DEFAULT: '#3A2018',
          soft: '#54352A',
        },
        sage: {
          light: '#DCE8DC',
          DEFAULT: '#4A7C59',
          dark: '#35603F',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(58,32,24,0.07), 0 12px 32px rgba(58,32,24,0.06)',
        float: '0 8px 40px rgba(58,32,24,0.16)',
      },
    },
  },
  plugins: [],
};
