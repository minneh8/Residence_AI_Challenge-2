/** Variável do tema (canais RGB) com suporte a opacidade: bg-accent/20. */
const tema = (nome) => `rgb(var(--${nome}) / <alpha-value>)`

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
        // Cor de destaque do tema atual (styles/temas.css). Os números seguem a
        // escala do azul que ela substitui: 50–100 fundo suave, 300/700 texto,
        // 400–500 foco e indicadores, 600 preenchimento.
        accent: {
          DEFAULT: tema('accent'),
          hover: tema('accent-hover'),
          soft: tema('accent-soft'),
          contrast: tema('accent-contrast'),
          ink: tema('accent-ink'),
          ring: tema('accent-ring'),
          50: tema('accent-soft'),
          100: tema('accent-soft'),
          200: tema('accent-ink'),
          300: tema('accent-ink'),
          400: tema('accent-ring'),
          500: tema('accent-ring'),
          600: tema('accent'),
          700: tema('accent-ink'),
          800: tema('accent-ink'),
          900: tema('accent-ink'),
          950: tema('accent-soft'),
        },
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
