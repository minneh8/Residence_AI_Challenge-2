import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { eachDayOfInterval, isSameDay, isToday } from 'date-fns'
import { CalendarCheck2 } from 'lucide-react'
import type { StudyEvent } from '../types'
import { EVENT_TYPES } from '../lib/eventTypes'
import { layoutDay, type Cluster } from '../lib/layout'
import {
  END_HOUR,
  HOUR_HEIGHT,
  START_HOUR,
  capitalize,
  fmtPt,
  fmtRange,
  fmtTime,
  pluralAtividades,
  sameWeek,
  timeToPx,
  weekEnd,
  weekStart,
} from '../lib/time'
import { useDismiss } from '../hooks/useDismiss'
import { EventCard } from './EventCard'

const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i)
export const GRID_HEIGHT = (END_HOUR - START_HOUR) * HOUR_HEIGHT
const MAX_LANES = 2
const CHIP_HEIGHT = 24
const GRID_COLS = 'grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]'

interface Props {
  anchor: Date
  events: StudyEvent[]
  now: Date
  onSelect: (e: StudyEvent) => void
}

export function WeekView({ anchor, events, now, onSelect }: Props) {
  const days = useMemo(() => eachDayOfInterval({ start: weekStart(anchor), end: weekEnd(anchor) }), [anchor])
  const scrollRef = useRef<HTMLDivElement>(null)
  const [openPopover, setOpenPopover] = useState<string | null>(null)

  // Ao abrir a semana atual, rola até perto da hora atual.
  const isCurrentWeek = sameWeek(anchor, now)
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = isCurrentWeek ? Math.max(0, timeToPx(now) - 2 * HOUR_HEIGHT) : 0
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCurrentWeek, days[0].getTime()])

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition-colors duration-200 dark:bg-slate-800 dark:ring-slate-700">
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto">
        <div className="min-w-[760px]">
          {/* Cabeçalho dos dias */}
          <div className={`${GRID_COLS} sticky top-0 z-30 border-b border-slate-200 bg-white transition-colors duration-200 dark:border-slate-700 dark:bg-slate-800`}>
            <div className="flex items-end justify-center pb-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">GMT-3</div>
            {days.map((day) => {
              const today = isToday(day)
              return (
                <div
                  key={day.toISOString()}
                  className={`border-l border-slate-200 py-3 text-center transition-colors duration-200 dark:border-slate-700 ${
                    today ? 'bg-blue-50 dark:bg-blue-500/15' : ''
                  }`}
                  title={capitalize(fmtPt(day, "EEEE, d 'de' MMMM"))}
                >
                  <div
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      today ? 'text-blue-700 dark:text-blue-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {fmtPt(day, 'EEE').replace('.', '')}
                  </div>
                  <div className={`mt-0.5 text-2xl font-semibold ${today ? 'text-blue-700 dark:text-blue-300' : ''}`}>
                    {day.getDate()}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Grade de horários */}
          <div className={GRID_COLS}>
            <HourLabels />

            {days.map((day, dayIndex) => (
              <DayColumn
                key={day.toISOString()}
                day={day}
                dayIndex={dayIndex}
                events={events.filter((e) => isSameDay(e.start, day))}
                now={now}
                openPopover={openPopover}
                setOpenPopover={setOpenPopover}
                onSelect={onSelect}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Régua de horários (7h às 23h) à esquerda da grade. */
export function HourLabels() {
  return (
    <div className="relative" style={{ height: GRID_HEIGHT }} aria-hidden="true">
      {HOURS.map((h) => (
        <span
          key={h}
          className={`absolute right-2 text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400 ${
            h === START_HOUR ? 'translate-y-1' : '-translate-y-1/2'
          }`}
          style={{ top: (h - START_HOUR) * HOUR_HEIGHT }}
        >
          {h}h
        </span>
      ))}
    </div>
  )
}

interface DayColumnProps {
  day: Date
  dayIndex: number
  events: StudyEvent[]
  now: Date
  openPopover: string | null
  setOpenPopover: (id: string | null) => void
  onSelect: (e: StudyEvent) => void
  /** Deixa os eventos que já terminaram com opacidade reduzida. */
  dimPast?: boolean
  /** Substitui a mensagem padrão de dia vazio. */
  emptyContent?: ReactNode
}

/** Uma coluna de dia da grade (usada no calendário semanal e no card "Hoje"). */
export function DayColumn({
  day,
  dayIndex,
  events,
  now,
  openPopover,
  setOpenPopover,
  onSelect,
  dimPast = false,
  emptyContent,
}: DayColumnProps) {
  const today = isToday(day)
  const clusters = useMemo(() => layoutDay(events), [events])
  const nowTop = timeToPx(now)
  const showNow = today && nowTop >= 0 && nowTop <= GRID_HEIGHT

  return (
    <div
      className={`hatch relative border-l border-slate-200 transition-colors duration-200 dark:border-slate-700 ${
        today ? 'bg-blue-50/70 dark:bg-blue-500/[0.08]' : ''
      }`}
      style={{ height: GRID_HEIGHT }}
    >
      {/* Linhas das horas */}
      {HOURS.slice(1).map((h) => (
        <div
          key={h}
          className="absolute inset-x-0 border-t border-slate-200/80 dark:border-slate-700/70"
          style={{ top: (h - START_HOUR) * HOUR_HEIGHT }}
          aria-hidden="true"
        />
      ))}

      {events.length === 0 &&
        (emptyContent ?? (
          <div className="absolute inset-x-2 top-6 flex flex-col items-center gap-1.5 rounded-xl bg-white/90 px-2 py-3 text-center text-xs text-slate-600 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800/90 dark:text-slate-400 dark:ring-slate-700">
            <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
            Nenhuma atividade neste dia
          </div>
        ))}

      {clusters.map((cluster, ci) => (
        <ClusterBlock
          key={ci}
          id={`${dayIndex}-${ci}`}
          cluster={cluster}
          now={dimPast ? now : null}
          alignRight={dayIndex >= 2}
          open={openPopover === `${dayIndex}-${ci}`}
          setOpenPopover={setOpenPopover}
          onSelect={onSelect}
        />
      ))}

      {showNow && (
        <div
          className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
          style={{ top: nowTop - 1 }}
          aria-label={`Agora: ${fmtTime(now)}`}
          role="img"
        >
          <span className="-ml-1.5 h-3 w-3 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-800" />
          <span className="h-0.5 flex-1 bg-red-500" />
        </div>
      )}
    </div>
  )
}

interface ClusterProps {
  id: string
  cluster: Cluster
  /** Quando informado, eventos que terminaram antes disso ficam apagados. */
  now: Date | null
  alignRight: boolean
  open: boolean
  setOpenPopover: (id: string | null) => void
  onSelect: (e: StudyEvent) => void
}

function ClusterBlock({ id, cluster, now, alignRight, open, setOpenPopover, onSelect }: ClusterProps) {
  const lanes = Math.min(cluster.laneCount, MAX_LANES)
  const visible = cluster.items.filter((i) => i.lane < MAX_LANES)
  const hiddenCount = cluster.items.length - visible.length
  const chipTop = timeToPx(cluster.end) - CHIP_HEIGHT - 4

  const popRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpenPopover(null), [setOpenPopover])
  useDismiss(popRef, open, close)

  return (
    <>
      {visible.map(({ event, lane }) => {
        const top = timeToPx(event.start)
        const height = timeToPx(event.end) - top
        return (
          <EventCard
            key={event.id}
            event={event}
            height={height}
            onSelect={onSelect}
            past={now !== null && event.end <= now}
            style={{
              top: top + 1,
              height: height - 2,
              left: `calc(${(lane * 100) / lanes}% + 3px)`,
              width: `calc(${100 / lanes}% - 6px)`,
            }}
          />
        )
      })}

      {hiddenCount > 0 && (
        <div ref={popRef} className="absolute right-1 z-20" style={{ top: chipTop }}>
          <button
            type="button"
            onClick={() => setOpenPopover(open ? null : id)}
            aria-expanded={open}
            aria-haspopup="dialog"
            className="h-6 whitespace-nowrap rounded-full bg-slate-900 px-2.5 text-[11px] font-semibold text-white shadow-md transition-colors hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            +{pluralAtividades(hiddenCount)}
          </button>

          {open && (
            <div
              role="dialog"
              aria-label="Atividades neste horário"
              className={`absolute top-full z-40 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-800 ${
                alignRight ? 'right-0' : 'left-0'
              }`}
            >
              <p className="px-1 pb-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                {pluralAtividades(cluster.items.length)} entre {fmtRange(cluster.start, cluster.end).replace(' – ', ' e ')}
              </p>
              <ul className="space-y-1">
                {cluster.items.map(({ event }) => {
                  const cfg = EVENT_TYPES[event.type]
                  const Icon = cfg.icon
                  return (
                    <li key={event.id}>
                      <button
                        type="button"
                        onClick={() => {
                          close()
                          onSelect(event)
                        }}
                        className="flex w-full items-start gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-700"
                      >
                        <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg ${cfg.badge}`}>
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">{event.title}</span>
                          <span className="block text-xs text-slate-600 dark:text-slate-400">
                            {event.subject} · {fmtRange(event.start, event.end)}
                          </span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </>
  )
}
