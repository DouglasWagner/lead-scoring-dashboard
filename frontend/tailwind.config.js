/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#132a2f',
        mist: '#f3f7f6',
        signal: '#0f766e',
      },
      boxShadow: {
        card: '0 10px 30px -18px rgba(15, 23, 42, 0.28)',
      },
    },
  },
  plugins: [],
};
