import { forwardRef, memo, useEffect, useMemo, useState } from 'react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  subMonths,
} from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { EventType, StudyEvent } from '../types'
import { EVENT_TYPES, EVENT_TYPE_ORDER } from '../lib/eventTypes'
import { capitalize, fmtPt, sameWeek, weekEnd, weekStart } from '../lib/time'
import { Card } from './Card'

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
const WEEKDAY_NAMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']

/** 0 = normal (28 px + pontinhos); 1 = sem pontinhos; 2 = sem pontinhos e células de 24 px. */
export type Densidade = 0 | 1 | 2

interface Props {
  anchor: Date
  events: StudyEvent[]
  onSelectDay: (d: Date) => void
  /** Quando a coluna não cabe na altura da tela, só o mini calendário encolhe. */
  densidade?: Densidade
}

export const MiniCalendar = memo(
  forwardRef<HTMLElement, Props>(function MiniCalendar({ anchor, events, onSelectDay, densidade = 0 }, ref) {
  const [month, setMonth] = useState(() => startOfMonth(anchor))

  // Quando a semana principal muda de mês, o mini calendário acompanha.
  useEffect(() => {
    setMonth(startOfMonth(anchor))
  }, [anchor])

  const days = useMemo(
    () => eachDayOfInterval({ start: weekStart(startOfMonth(month)), end: weekEnd(endOfMonth(month)) }),
    [month],
  )

  const typesByDay = useMemo(() => {
    const map = new Map<string, Set<EventType>>()
    for (const e of events) {
      const key = e.start.toDateString()
      if (!map.has(key)) map.set(key, new Set())
      map.get(key)!.add(e.type)
    }
    return map
  }, [events])

  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))

  const comPontos = densidade === 0
  const celula = densidade === 2 ? 'h-6 w-6 text-xs' : 'h-7 w-7 text-[13px]'

  const navBtn =
    'grid h-7 w-7 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:bg-slate-700'

  return (
    <Card
      ref={ref}
      title={capitalize(fmtPt(month, 'MMMM yyyy'))}
      action={
        <div className="flex gap-1">
          <button type="button" className={navBtn} onClick={() => setMonth((m) => subMonths(m, 1))} aria-label="Mês anterior" title="Mês anterior">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" className={navBtn} onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Próximo mês" title="Próximo mês">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      }
    >
      <div className="grid h-[18px] grid-cols-7 items-center text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        {WEEKDAYS.map((d, i) => (
          <abbr key={i} title={WEEKDAY_NAMES[i]} className="no-underline">
            {d}
          </abbr>
        ))}
      </div>

      <div className="flex flex-col gap-px">
        {weeks.map((week) => {
          const selectedWeek = sameWeek(week[0], anchor)
          return (
            <div
              key={week[0].toISOString()}
              className={`grid grid-cols-7 rounded-xl ${selectedWeek ? 'bg-accent-50 dark:bg-accent-500/15' : ''}`}
            >
              {week.map((day) => {
                const types = typesByDay.get(day.toDateString())
                const today = isToday(day)
                const inMonth = isSameMonth(day, month)
                const selected = isSameDay(day, anchor)
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => onSelectDay(day)}
                    title={capitalize(fmtPt(day, "EEEE, d 'de' MMMM"))}
                    aria-label={capitalize(fmtPt(day, "EEEE, d 'de' MMMM"))}
                    className="group flex flex-col items-center focus:outline-none"
                  >
                    <span
                      className={`grid ${celula} place-items-center rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-accent-500 ${
                        today
                          ? 'bg-accent font-semibold text-accent-contrast'
                          : selected
                            ? 'font-semibold text-accent-700 ring-1 ring-accent-300 dark:text-accent-300 dark:ring-accent-500/50'
                            : inMonth
                              ? 'text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-slate-700'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                    {comPontos && (
                      <span className="mt-px flex h-1 gap-0.5" aria-hidden="true">
                        {types &&
                          EVENT_TYPE_ORDER.filter((t) => types.has(t)).map((t) => (
                            <span key={t} className={`h-1 w-1 rounded-full ${EVENT_TYPES[t].dot}`} />
                          ))}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
    </Card>
  )
})
)
