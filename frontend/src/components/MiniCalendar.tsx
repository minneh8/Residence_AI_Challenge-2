import { useEffect, useMemo, useState } from 'react'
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

interface Props {
  anchor: Date
  events: StudyEvent[]
  onSelectDay: (d: Date) => void
}

export function MiniCalendar({ anchor, events, onSelectDay }: Props) {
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

  const navBtn =
    'grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-700'

  return (
    <Card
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
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        {WEEKDAYS.map((d, i) => (
          <abbr key={i} title={WEEKDAY_NAMES[i]} className="py-1 no-underline">
            {d}
          </abbr>
        ))}
      </div>

      <div className="mt-1 flex flex-col gap-0.5">
        {weeks.map((week) => {
          const selectedWeek = sameWeek(week[0], anchor)
          return (
            <div
              key={week[0].toISOString()}
              className={`grid grid-cols-7 rounded-xl ${selectedWeek ? 'bg-blue-50 dark:bg-blue-500/15' : ''}`}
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
                    className="group flex flex-col items-center py-1 focus:outline-none"
                  >
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-full text-sm transition-colors group-focus-visible:ring-2 group-focus-visible:ring-blue-500 ${
                        today
                          ? 'bg-blue-600 font-semibold text-white dark:bg-blue-500'
                          : selected
                            ? 'font-semibold text-blue-700 ring-1 ring-blue-300 dark:text-blue-300 dark:ring-blue-500/50'
                            : inMonth
                              ? 'text-slate-800 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-700'
                              : 'text-slate-500 hover:bg-slate-100 dark:text-slate-500 dark:hover:bg-slate-700'
                      }`}
                    >
                      {day.getDate()}
                    </span>
                    <span className="mt-0.5 flex h-1.5 gap-0.5" aria-hidden="true">
                      {types &&
                        EVENT_TYPE_ORDER.filter((t) => types.has(t)).map((t) => (
                          <span key={t} className={`h-1.5 w-1.5 rounded-full ${EVENT_TYPES[t].dot}`} />
                        ))}
                    </span>
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
    </Card>
  )
}
