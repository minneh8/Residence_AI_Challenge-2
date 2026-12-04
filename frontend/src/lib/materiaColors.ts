import type { CorMateria } from '../data/mock'

export interface MateriaCor {
  /** Faixa/bolinha de cor sólida */
  strip: string
  /** Selo pequeno com a sigla (fundo claro + texto escuro) */
  badge: string
  /** Círculo com a sigla em texto branco (tom escuro o bastante para AA) */
  solid: string
  /** Cor usada no fundo ambiente (manchas desfocadas) */
  hex: string
  /** Tom escuro (o mesmo do solid) para fundos com texto branco fora do Tailwind, ex.: gráficos */
  solidHex: string
}

export const MATERIA_CORES: Record<CorMateria, MateriaCor> = {
  azul: {
    strip: 'bg-blue-500',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-500/25 dark:text-blue-100',
    solid: 'bg-blue-600 text-white',
    hex: '#3b82f6',
    solidHex: '#2563eb',
  },
  teal: {
    strip: 'bg-teal-500',
    badge: 'bg-teal-100 text-teal-800 dark:bg-teal-500/25 dark:text-teal-100',
    solid: 'bg-teal-700 text-white',
    hex: '#14b8a6',
    solidHex: '#0f766e',
  },
  violeta: {
    strip: 'bg-violet-500',
    badge: 'bg-violet-100 text-violet-800 dark:bg-violet-500/25 dark:text-violet-100',
    solid: 'bg-violet-600 text-white',
    hex: '#8b5cf6',
    solidHex: '#7c3aed',
  },
  coral: {
    strip: 'bg-coral-500',
    badge: 'bg-coral-100 text-coral-800 dark:bg-coral-500/25 dark:text-coral-100',
    solid: 'bg-coral-700 text-white',
    hex: '#f05a3a',
    solidHex: '#b43420',
  },
  ambar: {
    strip: 'bg-amber-500',
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/25 dark:text-amber-100',
    solid: 'bg-amber-700 text-white',
    hex: '#f59e0b',
    solidHex: '#b45309',
  },
  rosa: {
    strip: 'bg-rose-500',
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-500/25 dark:text-rose-100',
    solid: 'bg-rose-600 text-white',
    hex: '#f43f5e',
    solidHex: '#e11d48',
  },
}
