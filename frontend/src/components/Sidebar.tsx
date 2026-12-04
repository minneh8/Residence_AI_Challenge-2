import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  BookMarked,
  CalendarDays,
  FileText,
  HelpCircle,
  Home,
  Menu,
  PencilLine,
  Settings,
  type LucideIcon,
} from 'lucide-react'
import { motion } from 'motion/react'
import type { PageId } from '../types'
import { useMotionPresets } from '../lib/motion'
import { GlassPanel } from './ui/GlassPanel'

interface NavItem {
  id: PageId
  label: string
  icon: LucideIcon
}

const MAIN_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Início', icon: Home },
  { id: 'calendario', label: 'Calendário', icon: CalendarDays },
  { id: 'materias', label: 'Matérias', icon: BookMarked },
  { id: 'resumos', label: 'Resumos', icon: FileText },
  { id: 'exercicios', label: 'Exercícios', icon: PencilLine },
  { id: 'desempenho', label: 'Desempenho', icon: BarChart3 },
  { id: 'configuracoes', label: 'Configurações', icon: Settings },
]

const HELP_ITEM: NavItem = { id: 'ajuda', label: 'Ajuda', icon: HelpCircle }

export const PAGE_LABELS: Record<PageId, string> = Object.fromEntries(
  [...MAIN_ITEMS, HELP_ITEM].map((i) => [i.id, i.label]),
) as Record<PageId, string>

export function Sidebar() {
  const [expanded, setExpanded] = useState(false)
  const { springTab } = useMotionPresets()

  const renderItem = (item: NavItem) => {
    const Icon = item.icon
    return (
      <li key={item.id} className="group relative">
        <NavLink
          to={item.id === 'inicio' ? '/' : `/${item.id}`}
          end={item.id === 'inicio'}
          aria-label={item.label}
          className={({ isActive }) =>
            `relative flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
              isActive
                ? 'text-accent-contrast'
                : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {/* Pílula do item ativo: uma só, que desliza entre os itens. */}
              {isActive && (
                <motion.span
                  layoutId="sidebar-active"
                  transition={springTab}
                  className="absolute inset-0 rounded-xl bg-accent shadow-sm"
                  aria-hidden="true"
                />
              )}
              <Icon className="relative h-5 w-5 shrink-0" aria-hidden="true" />
              {expanded && <span className="relative truncate">{item.label}</span>}
            </>
          )}
        </NavLink>
        {!expanded && (
          <span
            role="tooltip"
            className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-slate-100 dark:text-slate-900"
          >
            {item.label}
          </span>
        )}
      </li>
    )
  }

  return (
    <GlassPanel
      as="nav"
      aria-label="Navegação principal"
      className={`relative z-20 flex shrink-0 flex-col px-2.5 py-4 transition-[width] duration-200 ${expanded ? 'w-52' : 'w-16'}`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label={expanded ? 'Recolher menu' : 'Expandir menu'}
        aria-expanded={expanded}
        title={expanded ? 'Recolher menu' : 'Expandir menu'}
        className="mb-4 flex h-11 w-full items-center gap-3 rounded-xl px-3 text-slate-600 transition-colors duration-200 hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white"
      >
        <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
        {expanded && <span className="text-sm font-semibold">Glaux</span>}
      </button>

      <ul className="flex flex-1 flex-col gap-1">{MAIN_ITEMS.map(renderItem)}</ul>
      <ul className="mt-4">{renderItem(HELP_ITEM)}</ul>
    </GlassPanel>
  )
}
