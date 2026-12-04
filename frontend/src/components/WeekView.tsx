import { memo, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { eachDayOfInterval, isSameDay, isToday } from 'date-fns'
import { CalendarCheck2 } from 'lucide-react'
import type { StudyEvent } from '../types'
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
  /** "+N atividades": abre a lista do horário no modal central. */
  onVerMais: (eventos: StudyEvent[], titulo: string) => void
}

/** Memo: abrir/fechar o modal de evento não re-renderiza a grade. */
export const WeekView = memo(function WeekView({ anchor, events, now, onSelect, onVerMais }: Props) {
  const days = useMemo(() => eachDayOfInterval({ start: weekStart(anchor), end: weekEnd(anchor) }), [anchor])
  // Eventos de cada dia com identidade estável: os DayColumn (memo) só re-renderizam quando o dia muda.
  const porDia = useMemo(() => days.map((day) => events.filter((e) => isSameDay(e.start, day))), [days, events])
  const scrollRef = useRef<HTMLDivElement>(null)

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
      {/* layoutScroll: o modal mede o card de origem considerando a rolagem da grade. */}
      <motion.div ref={scrollRef} layoutScroll className="min-h-0 flex-1 overflow-auto">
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
                    today ? 'bg-accent-50 dark:bg-accent-500/15' : ''
                  }`}
                  title={capitalize(fmtPt(day, "EEEE, d 'de' MMMM"))}
                >
                  <div
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      today ? 'text-accent-700 dark:text-accent-300' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {fmtPt(day, 'EEE').replace('.', '')}
                  </div>
                  <div className={`mt-0.5 text-2xl font-semibold ${today ? 'text-accent-700 dark:text-accent-300' : ''}`}>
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
                events={porDia[dayIndex]}
                now={now}
                onSelect={onSelect}
                onVerMais={onVerMais}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
})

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
  events: StudyEvent[]
  now: Date
  onSelect: (e: StudyEvent) => void
  onVerMais: (eventos: StudyEvent[], titulo: string) => void
  /** Deixa os eventos que já terminaram com opacidade reduzida. */
  dimPast?: boolean
  /** Substitui a mensagem padrão de dia vazio. */
  emptyContent?: ReactNode
}

/** Uma coluna de dia da grade (usada no calendário semanal e no card "Hoje"). */
export const DayColumn = memo(function DayColumn({
  day,
  events,
  now,
  onSelect,
  onVerMais,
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
        today ? 'bg-accent-50/70 dark:bg-accent-500/[0.08]' : ''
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
          cluster={cluster}
          now={dimPast ? now : null}
          onSelect={onSelect}
          onVerMais={onVerMais}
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
})

interface ClusterProps {
  cluster: Cluster
  /** Quando informado, eventos que terminaram antes disso ficam apagados. */
  now: Date | null
  onSelect: (e: StudyEvent) => void
  onVerMais: (eventos: StudyEvent[], titulo: string) => void
}

function ClusterBlock({ cluster, now, onSelect, onVerMais }: ClusterProps) {
  const lanes = Math.min(cluster.laneCount, MAX_LANES)
  const visible = cluster.items.filter((i) => i.lane < MAX_LANES)
  const hiddenCount = cluster.items.length - visible.length
  const chipTop = timeToPx(cluster.end) - CHIP_HEIGHT - 4

  return (
    <>
      {visible.map(({ event, lane }) => {
        const top = timeToPx(event.start)
        return (
          <EventCard
            key={event.id}
            event={event}
            top={top}
            height={timeToPx(event.end) - top}
            lane={lane}
            lanes={lanes}
            onSelect={onSelect}
            past={now !== null && event.end <= now}
          />
        )
      })}

      {hiddenCount > 0 && (
        <div className="absolute right-1 z-20" style={{ top: chipTop }}>
          <button
            type="button"
            onClick={() =>
              onVerMais(
                cluster.items.map((i) => i.event),
                `${pluralAtividades(cluster.items.length)} entre ${fmtRange(cluster.start, cluster.end).replace(' – ', ' e ')}`,
              )
            }
            aria-haspopup="dialog"
            className="h-6 whitespace-nowrap rounded-full bg-slate-900 px-2.5 text-[11px] font-semibold text-white shadow-md transition-colors hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
          >
            +{pluralAtividades(hiddenCount)}
          </button>
        </div>
      )}
    </>
  )
}
