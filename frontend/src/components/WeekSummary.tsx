import type { StudyEvent } from '../types'
import { EVENT_TYPES, EVENT_TYPE_ORDER } from '../lib/eventTypes'
import { Card } from './Card'

const R = 52
const STROKE = 14
const C = 2 * Math.PI * R
const GAP = 3 // espaço entre fatias, em px do perímetro

export function WeekSummary({ events }: { events: StudyEvent[] }) {
  const total = events.length
  const counts = EVENT_TYPE_ORDER.map((type) => ({
    type,
    count: events.filter((e) => e.type === type).length,
  }))

  let offset = 0
  const slices = counts
    .filter((c) => c.count > 0)
    .map((c) => {
      const len = (c.count / total) * C
      const slice = { ...c, dash: Math.max(len - GAP, 0.5), offset }
      offset += len
      return slice
    })

  return (
    <Card title="Resumo da semana">
      <div className="flex justify-center">
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label={`${total} atividades nesta semana`}>
            <circle cx="70" cy="70" r={R} fill="none" strokeWidth={STROKE} className="stroke-slate-100 dark:stroke-slate-700" />
            {slices.map((s) => (
              <circle
                key={s.type}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                strokeWidth={STROKE}
                strokeDasharray={`${s.dash} ${C - s.dash}`}
                strokeDashoffset={-s.offset}
                className={`${EVENT_TYPES[s.type].stroke} transition-[stroke] duration-200`}
              >
                <title>{`${EVENT_TYPES[s.type].legend}: ${s.count}`}</title>
              </circle>
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold leading-none">{total}</span>
            <span className="mt-1 text-xs text-slate-600 dark:text-slate-400">{total === 1 ? 'atividade' : 'atividades'}</span>
          </div>
        </div>
      </div>

      {total === 0 ? (
        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">Nenhuma atividade nesta semana. Aproveite para descansar!</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {counts.map(({ type, count }) => (
            <li key={type} className="flex items-center gap-2.5 text-sm">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${EVENT_TYPES[type].dot}`} aria-hidden="true" />
              <span className="flex-1 text-slate-700 dark:text-slate-300">{EVENT_TYPES[type].legend}</span>
              <span className="font-semibold tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
