/** Tons de status reaproveitados em toda a interface (contraste AA nos dois temas). */
export type Tone = 'verde' | 'ambar' | 'vermelho' | 'azul'

export interface ToneClasses {
  /** Texto colorido sobre fundo neutro */
  text: string
  /** Preenchimento de barra de progresso */
  bar: string
  /** Traço de SVG (anéis de progresso) */
  stroke: string
  /** Selo pequeno (pílula) */
  chip: string
  /** Caixa de destaque com texto */
  box: string
}

export const TONES: Record<Tone, ToneClasses> = {
  verde: {
    text: 'text-emerald-700 dark:text-emerald-400',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
    stroke: 'stroke-emerald-500 dark:stroke-emerald-400',
    chip: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    box: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200',
  },
  ambar: {
    text: 'text-amber-700 dark:text-amber-400',
    bar: 'bg-amber-500 dark:bg-amber-400',
    stroke: 'stroke-amber-500 dark:stroke-amber-400',
    chip: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    box: 'bg-amber-50 text-amber-900 dark:bg-amber-500/15 dark:text-amber-200',
  },
  vermelho: {
    text: 'text-red-700 dark:text-red-400',
    bar: 'bg-red-500 dark:bg-red-400',
    stroke: 'stroke-red-500 dark:stroke-red-400',
    chip: 'bg-red-50 text-red-800 dark:bg-red-500/15 dark:text-red-300',
    box: 'bg-red-50 text-red-900 dark:bg-red-500/15 dark:text-red-200',
  },
  azul: {
    text: 'text-blue-700 dark:text-blue-300',
    bar: 'bg-blue-500 dark:bg-blue-400',
    stroke: 'stroke-blue-500 dark:stroke-blue-400',
    chip: 'bg-blue-50 text-blue-800 dark:bg-blue-500/15 dark:text-blue-300',
    box: 'bg-blue-50 text-blue-900 dark:bg-blue-500/15 dark:text-blue-200',
  },
}
