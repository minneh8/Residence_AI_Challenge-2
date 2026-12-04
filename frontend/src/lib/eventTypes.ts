import { BookOpen, GraduationCap, PencilLine, RotateCcw, type LucideIcon } from 'lucide-react'
import type { EventType } from '../types'

export interface EventTypeConfig {
  label: string
  /** Rótulo no plural, para legendas */
  legend: string
  icon: LucideIcon
  /** De onde veio o evento (mostrado no painel lateral) */
  origin: string
  /** Pílula com ícone + rótulo */
  badge: string
  /** Card na grade do calendário */
  card: string
  /** Texto secundário dentro do card */
  muted: string
  /** Bolinha de legenda */
  dot: string
  /** Fatia do gráfico de rosca */
  stroke: string
}

export const EVENT_TYPE_ORDER: EventType[] = ['aula', 'estudo', 'revisao', 'prova']

export const EVENT_TYPES: Record<EventType, EventTypeConfig> = {
  aula: {
    label: 'Aula',
    legend: 'Aulas',
    icon: GraduationCap,
    origin: 'Importada do Canvas',
    badge: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-200',
    card: 'border-blue-200 border-l-blue-500 bg-blue-50 text-blue-950 dark:border-blue-500/30 dark:border-l-blue-400 dark:bg-blue-500/15 dark:text-blue-50',
    muted: 'text-blue-800/80 dark:text-blue-200/80',
    dot: 'bg-blue-500',
    stroke: 'stroke-blue-500',
  },
  estudo: {
    label: 'Estudo',
    legend: 'Estudos',
    icon: BookOpen,
    origin: 'Planejado pelo Glaux',
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200',
    card: 'border-emerald-200 border-l-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-500/30 dark:border-l-emerald-400 dark:bg-emerald-500/15 dark:text-emerald-50',
    muted: 'text-emerald-800/80 dark:text-emerald-200/80',
    dot: 'bg-emerald-500',
    stroke: 'stroke-emerald-500',
  },
  revisao: {
    label: 'Revisão',
    legend: 'Revisões',
    icon: RotateCcw,
    origin: 'Planejada pelo Glaux antes da prova',
    badge: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200',
    card: 'border-violet-200 border-l-violet-500 bg-violet-50 text-violet-950 dark:border-violet-500/30 dark:border-l-violet-400 dark:bg-violet-500/15 dark:text-violet-50',
    muted: 'text-violet-800/80 dark:text-violet-200/80',
    dot: 'bg-violet-500',
    stroke: 'stroke-violet-500',
  },
  prova: {
    label: 'Prova',
    legend: 'Provas',
    icon: PencilLine,
    origin: 'Importada do Canvas',
    badge: 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-200',
    card: 'border-red-200 border-l-red-500 bg-red-50 text-red-950 dark:border-red-500/30 dark:border-l-red-400 dark:bg-red-500/15 dark:text-red-50',
    muted: 'text-red-800/80 dark:text-red-200/80',
    dot: 'bg-red-500',
    stroke: 'stroke-red-500',
  },
}
