/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B1120', // deep navy
        surface: '#111827', // charcoal dark surface
        surfaceHover: '#1F2937',
        border: '#1F293D',
        cyanAccent: '#06B6D4',
        tealAccent: '#14B8A6',
        hazardRed: '#EF4444',
        hazardOrange: '#F97316',
        hazardYellow: '#EAB308',
        hazardGreen: '#10B981',
        hazardGrey: '#6B7280',
        relocationBlue: '#3B82F6',
      },
    },
  },
  plugins: [],
}
