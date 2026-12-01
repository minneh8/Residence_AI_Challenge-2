import type { CSSProperties } from 'react'
import type { StudyEvent } from '../types'
import { EVENT_TYPES } from '../lib/eventTypes'
import { MATERIA_CORES } from '../lib/materiaColors'
import { fmtRange } from '../lib/time'

interface Props {
  event: StudyEvent
  style: CSSProperties
  height: number
  onSelect: (e: StudyEvent) => void
  /** Evento que já terminou: fica com opacidade reduzida. */
  past?: boolean
}

export function EventCard({ event, style, height, onSelect, past = false }: Props) {
  const cfg = EVENT_TYPES[event.type]
  const Icon = cfg.icon
  const range = fmtRange(event.start, event.end)
  const compact = height < 72
  const tooltip = `${event.title}\n${event.subjectName}\n${range}`

  return (
    <button
      type="button"
      onClick={() => onSelect(event)}
      title={tooltip}
      aria-label={`${cfg.label}: ${event.title}, ${event.subjectName}, ${range}${past ? ' (já passou)' : ''}`}
      style={style}
      className={`absolute flex flex-col overflow-hidden rounded-xl border border-l-4 px-2 py-1.5 text-left shadow-sm transition-[box-shadow,transform,background-color,border-color,color,opacity] duration-200 hover:z-10 hover:-translate-y-px hover:shadow-md focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-blue-500 ${cfg.card} ${
        past ? 'opacity-50 hover:opacity-100 focus-visible:opacity-100' : ''
      }`}
    >
      <div className="flex w-full items-start justify-between gap-1">
        <Icon className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {compact && <p className="min-w-0 flex-1 truncate text-xs font-semibold leading-tight">{event.title}</p>}
        <span
          className={`shrink-0 rounded-md px-1.5 py-px text-[10px] font-bold leading-tight tracking-wide ${MATERIA_CORES[event.cor].badge}`}
        >
          {event.subject}
        </span>
      </div>
      {!compact && <p className="mt-1 line-clamp-2 text-xs font-semibold leading-snug">{event.title}</p>}
      <p className={`mt-0.5 truncate text-[11px] font-medium tabular-nums ${cfg.muted}`}>{range}</p>
    </button>
  )
}
