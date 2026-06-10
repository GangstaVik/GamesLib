/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gamer: {
          purple: '#6D28D9',
          dark: '#0f0f13',
          darker: '#09090b',
          accent: '#A855F7'
        }
      }
    },
  },
  plugins: [],
}
