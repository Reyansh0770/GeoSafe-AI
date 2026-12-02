/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--color-background) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        surfaceHover: 'rgb(var(--color-surface-hover) / <alpha-value>)',
        border: 'rgb(var(--color-border) / <alpha-value>)',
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
