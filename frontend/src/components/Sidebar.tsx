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
import type { PageId } from '../types'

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

  const renderItem = (item: NavItem) => {
    const Icon = item.icon
    return (
      <li key={item.id} className="group relative">
        <NavLink
          to={item.id === 'inicio' ? '/' : `/${item.id}`}
          end={item.id === 'inicio'}
          aria-label={item.label}
          className={({ isActive }) =>
            `flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              isActive
                ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
            }`
          }
        >
          <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          {expanded && <span className="truncate">{item.label}</span>}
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
    <nav
      aria-label="Navegação principal"
      className={`flex shrink-0 flex-col border-r border-slate-200 bg-white px-2.5 py-4 transition-[width,background-color,border-color] duration-200 dark:border-slate-800 dark:bg-slate-900 ${
        expanded ? 'w-52' : 'w-16'
      }`}
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label={expanded ? 'Recolher menu' : 'Expandir menu'}
        aria-expanded={expanded}
        title={expanded ? 'Recolher menu' : 'Expandir menu'}
        className="mb-4 flex h-11 w-full items-center gap-3 rounded-xl px-3 text-slate-600 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
      >
        <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
        {expanded && <span className="text-sm font-semibold">Glaux</span>}
      </button>

      <ul className="flex flex-1 flex-col gap-1">{MAIN_ITEMS.map(renderItem)}</ul>
      <ul className="mt-4">{renderItem(HELP_ITEM)}</ul>
    </nav>
  )
}
