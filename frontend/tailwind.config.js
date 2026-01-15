/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'wa-bg': '#ece5dd',
        'wa-teal': '#075e54',
        'wa-green': '#25d366',
        'wa-light-green': '#dcf8c6',
      },
    },
  },
  plugins: [],
}