import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ViewId } from '../types'
import { capitalize, fmtPt, pluralAtividades } from '../lib/time'
import { GlauxLogo } from './GlauxLogo'
import { HeaderActions, iconBtn } from './HeaderActions'
import { SegmentedControl } from './SegmentedControl'
import { GlassPanel } from './ui/GlassPanel'

const VIEWS: { id: ViewId; label: string }[] = [
  { id: 'dia', label: 'Dia' },
  { id: 'semana', label: 'Semana' },
  { id: 'mes', label: 'Mês' },
  { id: 'ano', label: 'Ano' },
  { id: 'agenda', label: 'Agenda' },
]

interface Props {
  anchor: Date
  weekCount: number
  view: ViewId
  onViewChange: (v: ViewId) => void
  onToday: () => void
  onPrev: () => void
  onNext: () => void
}

/** Cabeçalho da página de calendário. */
export function Header({ anchor, weekCount, view, onViewChange, onToday, onPrev, onNext }: Props) {
  return (
    <GlassPanel as="header" className="relative z-30 mb-3 flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3">
      <div className="flex min-w-0 items-center gap-3">
        <GlauxLogo />
        <div className="min-w-0">
          <h1 className="text-lg font-semibold leading-tight">Seu calendário</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {pluralAtividades(weekCount)} {weekCount === 1 ? 'agendada' : 'agendadas'} para você
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onToday}
          className="h-10 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 shadow-sm transition-colors duration-200 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          Hoje
        </button>
        <button type="button" onClick={onPrev} className={iconBtn} aria-label="Semana anterior" title="Semana anterior">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={onNext} className={iconBtn} aria-label="Próxima semana" title="Próxima semana">
          <ChevronRight className="h-5 w-5" />
        </button>
        <span className="ml-1 min-w-[9rem] text-lg font-semibold" aria-live="polite">
          {capitalize(fmtPt(anchor, 'MMMM yyyy'))}
        </span>
      </div>

      <SegmentedControl options={VIEWS} value={view} onChange={onViewChange} ariaLabel="Visualização do calendário" />

      <HeaderActions />
    </GlassPanel>
  )
}
