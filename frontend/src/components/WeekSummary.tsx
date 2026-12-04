import { memo } from 'react'
import type { StudyEvent } from '../types'
import { EVENT_TYPES, EVENT_TYPE_ORDER } from '../lib/eventTypes'
import { Card } from './Card'

const SIZE = 88
const STROKE = 10
const R = (SIZE - STROKE) / 2
const C = 2 * Math.PI * R
const GAP = 2.5 // espaço entre fatias, em px do perímetro

/** Rosca de 88 px com o total no centro e a legenda (4 linhas) à direita. ~140 px de altura. */
export const WeekSummary = memo(function WeekSummary({ events }: { events: StudyEvent[] }) {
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
      <div className="flex items-center gap-4">
        <div className="relative shrink-0" style={{ width: SIZE, height: SIZE }}>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-full w-full -rotate-90" role="img" aria-label={`${total} atividades nesta semana`}>
            <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" strokeWidth={STROKE} className="stroke-slate-100 dark:stroke-slate-700" />
            {slices.map((s) => (
              <circle
                key={s.type}
                cx={SIZE / 2}
                cy={SIZE / 2}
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
          <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
            <span className="text-xl font-bold leading-none tabular-nums">{total}</span>
            <span className="mt-0.5 text-[10px] text-slate-600 dark:text-slate-400">{total === 1 ? 'atividade' : 'atividades'}</span>
          </div>
        </div>

        {total === 0 ? (
          <p className="min-w-0 flex-1 text-xs leading-snug text-slate-600 dark:text-slate-400">Nenhuma atividade nesta semana. Aproveite para descansar!</p>
        ) : (
          <ul className="min-w-0 flex-1 space-y-0.5">
            {counts.map(({ type, count }) => (
              <li key={type} className="flex h-5 items-center gap-2 text-[13px]">
                <span className={`h-2 w-2 shrink-0 rounded-full ${EVENT_TYPES[type].dot}`} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-slate-700 dark:text-slate-300">{EVENT_TYPES[type].legend}</span>
                <span className="font-semibold tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
})
