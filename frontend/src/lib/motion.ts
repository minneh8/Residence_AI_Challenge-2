import { useMemo } from 'react'
import { useReducedMotion, type Transition, type Variants } from 'motion/react'
import { useThemeContext } from '../hooks/ThemeContext'

/*
 * Presets de movimento do Glaux. Use só estes.
 * Sensação: calma. Nada de bounce, rotação, zoom grande ou loop,
 * e nada acima de 400 ms (exceto o crescimento das barras, 700 ms).
 *
 * Prefira `useMotionPresets()`: com "reduzir movimento" ativo no sistema
 * (ou "Reduzir animações" nas Configurações), ele devolve versões só com
 * fade, sem deslocamento.
 */

/** Curva padrão. */
export const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

/** Troca de rota. */
export const pageTransition: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.25, ease } },
  exit: { opacity: 0, transition: { duration: 0.15, ease } },
}

/** Listas e grupos de cards: o pai escalona os filhos de 40 em 40 ms. */
export const staggerList: { container: Variants; item: Variants } = {
  container: {
    hidden: {},
    show: { transition: { staggerChildren: 0.04 } },
  },
  item: {
    hidden: { opacity: 0, y: 6 },
    show: { opacity: 1, y: 0, transition: { duration: 0.25, ease } },
    exit: { opacity: 0, transition: { duration: 0.15, ease } },
  },
}

type HoverLift = { whileHover?: { y: number }; whileTap?: { scale: number }; transition?: Transition }

/** Cards clicáveis. */
export const hoverLift: HoverLift = {
  whileHover: { y: -2 },
  whileTap: { scale: 0.98 },
  transition: { duration: 0.15, ease },
}

/** Indicador deslizante de aba/segmented (e item ativo da sidebar). */
export const springTab: Transition = { type: 'spring', stiffness: 400, damping: 35 }

/** Barras e anéis de progresso: crescem em 700 ms, um depois do outro. */
export const growBar = (index = 0): Transition => ({ duration: 0.7, ease, delay: index * 0.08 })

/** Abrir/fechar seções. */
export const collapse: Variants = {
  closed: { height: 0, opacity: 0, transition: { duration: 0.25, ease } },
  open: { height: 'auto', opacity: 1, transition: { duration: 0.25, ease } },
}

/** Conteúdo de aba: fade + 6 px na direção da aba escolhida (custom = 1 ou -1). */
export const slideTab: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 6 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.2, ease } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -6, transition: { duration: 0.15, ease } }),
}

/**
 * `layoutId`s compartilhados entre o card da grade e o hero do detalhe:
 * ao abrir a matéria, a sigla e o nome "voam" de um para o outro.
 */
export const materiaLayoutId = {
  sigla: (id: string) => `materia-${id}-sigla`,
  nome: (id: string) => `materia-${id}-nome`,
}

/** Duração do "voo" dos elementos compartilhados. */
export const sharedLayout: Transition = { duration: 0.35, ease }

/** Painel lateral de vidro que entra pela direita. */
export const sidePanel: Variants = {
  closed: { x: '105%', transition: { duration: 0.25, ease } },
  open: { x: 0, transition: { duration: 0.3, ease } },
}

/**
 * Modal central que "sai" do card clicado (shared layout, `layoutId` no card e no modal).
 * Só transform e opacidade: o blur do vidro fica fixo.
 */
export const modalSpring: Transition = { type: 'spring', stiffness: 320, damping: 32 }

/** `layoutId` compartilhado entre o card de evento e o modal central. */
export const eventoLayoutId = (id: string) => `evento-${id}`

/** Modal sem card de origem (ex.: aberto por link): scale 0,96 → 1 + opacidade, 220 ms. */
export const modalEntrada: Variants = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.22, ease } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.16, ease } },
}

/** Conteúdo do modal: entra 120 ms depois da expansão, para o texto não deformar. */
export const modalConteudo: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.18, delay: 0.12, ease } },
  exit: { opacity: 0, transition: { duration: 0.08 } },
}

/** Números que sobem até o valor ao abrir a tela. */
export const contagem: Transition = { duration: 0.6, ease }

/** Elementos de gráfico (bolhas) que surgem um depois do outro: fade + escala 0,9 → 1. */
export const surgir = (index = 0): { initial: { opacity: number; scale: number }; animate: { opacity: number; scale: number }; transition: Transition } => ({
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.25, ease, delay: 0.1 + index * 0.06 },
})

/** Só opacidade (fundos escurecidos, overlays). */
export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, ease } },
  exit: { opacity: 0, transition: { duration: 0.15, ease } },
}

/** Toasts: sobem 8 px enquanto aparecem. */
export const toast: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease } },
  exit: { opacity: 0, transition: { duration: 0.15, ease } },
}

// ---------------------------------------------------------------------------
// Versões para "reduzir movimento": só fade
// ---------------------------------------------------------------------------

const fade = (duration = 0.2): Variants => ({
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
})

const reduced = {
  ease,
  pageTransition: fade(0.2),
  staggerList: {
    container: staggerList.container,
    item: {
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { duration: 0.2 } },
      exit: { opacity: 0, transition: { duration: 0.15 } },
    },
  },
  hoverLift: {} as HoverLift,
  springTab: { duration: 0 } as Transition,
  growBar: (): Transition => ({ duration: 0 }),
  collapse: {
    closed: { height: 0, opacity: 0, transition: { height: { duration: 0 }, opacity: { duration: 0.15 } } },
    open: { height: 'auto', opacity: 1, transition: { height: { duration: 0 }, opacity: { duration: 0.2 } } },
  } as Variants,
  slideTab: {
    enter: { opacity: 0 },
    center: { opacity: 1, transition: { duration: 0.2 } },
    exit: { opacity: 0, transition: { duration: 0.15 } },
  } as Variants,
  sidePanel: {
    closed: { opacity: 0, transition: { duration: 0.15 } },
    open: { opacity: 1, transition: { duration: 0.2 } },
  } as Variants,
  fadeIn,
  modalSpring: { duration: 0 } as Transition,
  modalEntrada: fade(0.2),
  modalConteudo: {
    initial: { opacity: 1 },
    animate: { opacity: 1 },
    exit: { opacity: 1 },
  } as Variants,
  toast: fade(0.2),
  sharedLayout: { duration: 0 } as Transition,
  contagem: { duration: 0 } as Transition,
  surgir: (index = 0) => ({
    initial: { opacity: 0, scale: 1 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.2, delay: index * 0.04 } as Transition,
  }),
}

const full = {
  ease,
  pageTransition,
  staggerList,
  hoverLift,
  springTab,
  growBar,
  collapse,
  slideTab,
  sidePanel,
  fadeIn,
  modalSpring,
  modalEntrada,
  modalConteudo,
  toast,
  sharedLayout,
  contagem,
  surgir,
}

export type MotionPresets = typeof full

/**
 * true quando o movimento deve ser reduzido: preferência do sistema
 * ou o toggle "Reduzir animações" das Configurações.
 */
export function useReduzirMovimento(): boolean {
  const sistema = useReducedMotion() ?? false
  const { reduzirAnimacoes } = useThemeContext()
  return sistema || reduzirAnimacoes
}

/** Os presets já ajustados à preferência de movimento (sistema ou Configurações). */
export function useMotionPresets(): MotionPresets {
  const reduce = useReduzirMovimento()
  return useMemo(() => (reduce ? (reduced as MotionPresets) : full), [reduce])
}
