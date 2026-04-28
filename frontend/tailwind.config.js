/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        accent: {
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
        },
        dark: {
          800: '#1e1b4b',
          900: '#0f0c29',
        }
      },
      boxShadow: {
        'hard': '6px 6px 0px 0px rgba(99,102,241,0.8)',
        'hard-orange': '6px 6px 0px 0px rgba(249,115,22,0.8)',
        'hard-dark': '6px 6px 0px 0px rgba(0,0,0,0.9)',
        'card': '0 10px 40px rgba(99,102,241,0.15)',
        'card-hover': '0 20px 60px rgba(99,102,241,0.25)',
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
        'gradient-card': 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
      },
    },
  },
  plugins: [],
}
