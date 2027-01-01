/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mrsm: {
          purple: '#431259',
          purpleDark: '#2C0A3B',
          purpleLight: '#6B2A85',
          gold: '#F2C12E',
          goldDark: '#C8960C',
          crimson: '#C8102E',
          cream: '#FAF8F5',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        serif: ['"Merriweather"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
