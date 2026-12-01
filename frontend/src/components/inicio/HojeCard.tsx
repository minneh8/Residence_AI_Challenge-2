import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { addDays, isSameDay, isToday } from 'date-fns'
import { ArrowRight, CalendarPlus, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import type { StudyEvent } from '../../types'
import { EVENT_TYPES } from '../../lib/eventTypes'
import { TONES } from '../../lib/tones'
import { HOUR_HEIGHT, capitalize, fmtPt, tempoAte, timeToPx } from '../../lib/time'
import { DayColumn, HourLabels } from '../WeekView'
import { useToast } from '../Toast'

interface Props {
  eventos: StudyEvent[]
  agora: Date
  onSelect: (e: StudyEvent) => void
  className?: string
}

const tituloDia = (offset: number, dia: Date) => {
  if (offset === 0) return 'Hoje'
  if (offset === 1) return 'Amanhã'
  if (offset === -1) return 'Ontem'
  return capitalize(fmtPt(dia, 'EEEE').replace('-feira', ''))
}

/** "Aula de Banco de Dados"; provas e entregas usam o próprio título. */
const nomeEvento = (e: StudyEvent) => (e.type === 'prova' ? e.title : `${EVENT_TYPES[e.type].label} de ${e.subjectName}`)

// Tamanhos de texto do card: text-sm (cabeçalho e destaque); os cards de evento são os do calendário.
export function HojeCard({ eventos, agora, onSelect, className = '' }: Props) {
  const toast = useToast()
  const [offset, setOffset] = useState(0)
  const [popover, setPopover] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const dia = useMemo(() => addDays(agora, offset), [agora, offset])
  const doDia = useMemo(() => eventos.filter((e) => isSameDay(e.start, dia)), [eventos, dia])
  const proximo = useMemo(
    () =>
      isToday(dia)
        ? doDia.filter((e) => e.start > agora).sort((a, b) => a.start.getTime() - b.start.getTime())[0]
        : undefined,
    [doDia, dia, agora],
  )

  // Abre posicionado na hora atual (ou no primeiro evento, em outros dias).
  const diaKey = dia.toDateString()
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const primeiro = [...doDia].sort((a, b) => a.start.getTime() - b.start.getTime())[0]
    const alvo = isToday(dia) ? timeToPx(agora) : primeiro ? timeToPx(primeiro.start) : 0
    el.scrollTop = Math.max(0, alvo - HOUR_HEIGHT)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diaKey])

  const navBtn =
    'grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-700'

  return (
    <section
      className={`flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition-colors duration-200 dark:bg-slate-800 dark:ring-slate-700 ${className}`}
    >
      <div className="flex items-center gap-2 px-5 pb-3 pt-5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {tituloDia(offset, dia)}{' '}
          <span className="font-normal text-slate-600 dark:text-slate-400">{fmtPt(dia, 'd MMM').replace('.', '')}</span>
        </h2>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className={navBtn} onClick={() => setOffset((o) => o - 1)} aria-label="Dia anterior" title="Dia anterior">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" className={navBtn} onClick={() => setOffset((o) => o + 1)} aria-label="Próximo dia" title="Próximo dia">
            <ChevronRight className="h-4 w-4" />
          </button>
          <Link
            to="/calendario"
            className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300 dark:hover:bg-blue-500/15"
          >
            Ver semana <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {proximo && (
        <button
          type="button"
          onClick={() => onSelect(proximo)}
          className={`mx-5 mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition-[filter] hover:brightness-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:brightness-125 ${TONES.azul.box}`}
        >
          <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0 truncate" title={`${nomeEvento(proximo)} · ${tempoAte(proximo.start, agora)}`}>
            <span className="font-semibold">Próximo:</span> {nomeEvento(proximo)} · {tempoAte(proximo.start, agora)}
          </span>
        </button>
      )}

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto border-t border-slate-200 dark:border-slate-700">
        <div className="grid grid-cols-[3.5rem_minmax(0,1fr)] pr-3">
          <HourLabels />
          <DayColumn
            day={dia}
            dayIndex={0}
            events={doDia}
            now={agora}
            openPopover={popover}
            setOpenPopover={setPopover}
            onSelect={onSelect}
            dimPast
            emptyContent={
              <div className="absolute inset-x-3 top-6 flex flex-col items-center gap-3 rounded-xl bg-white/95 px-4 py-6 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-800/95 dark:ring-slate-700">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Dia livre</p>
                <button
                  type="button"
                  onClick={() => toast('Em breve: integração com o Agente Tutor')}
                  className="flex h-9 items-center gap-2 rounded-xl border border-slate-300 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Planejar estudo
                </button>
              </div>
            }
          />
        </div>
      </div>
    </section>
  )
}
