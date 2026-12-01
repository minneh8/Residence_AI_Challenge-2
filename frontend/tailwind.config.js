/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // Coral não existe no Tailwind; escala própria para a paleta de matérias.
        coral: {
          50: '#fff4f1',
          100: '#ffe4dd',
          200: '#ffc9bb',
          300: '#ffa58f',
          400: '#fb7a5c',
          500: '#f05a3a',
          600: '#d9432a',
          700: '#b43420',
          800: '#8f2b1d',
          900: '#73271c',
          950: '#3f110b',
        },
      },
    },
  },
  plugins: [],
}
