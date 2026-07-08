/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: {
          primary: '#09090B',
          secondary: '#111215',
          cards: '#17181C',
          header: '#141518',
        },
        accent: '#58C4FF',
        border: 'rgba(255,255,255,0.08)',
        text: {
          primary: '#FAFAFA',
          secondary: '#A1A1AA',
          muted: '#71717A',
        },
        danger: '#EF4444',
        warning: '#F59E0B',
        success: '#22C55E',
        hover: 'rgba(255,255,255,0.05)',
        selection: 'rgba(88,196,255,0.15)',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        'default': '8px', // PRD: "Rounded corners between 8-10px only"
      }
    },
  },
  plugins: [],
}
