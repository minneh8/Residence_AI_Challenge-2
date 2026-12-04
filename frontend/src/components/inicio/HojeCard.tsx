import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { addDays, differenceInMinutes, isSameDay, isToday } from 'date-fns'
import { motion } from 'motion/react'
import { ArrowRight, CalendarPlus, ChevronLeft, ChevronRight } from 'lucide-react'
import type { StudyEvent } from '../../types'
import { EVENT_TYPES } from '../../lib/eventTypes'
import { useMotionPresets } from '../../lib/motion'
import { HOUR_HEIGHT, capitalize, fmtPt, fmtTime, tempoAte, timeToPx } from '../../lib/time'
import { DayColumn, HourLabels } from '../WeekView'
import { GlassPanel } from '../ui/GlassPanel'
import { botaoIcone, botaoSecundario, cardSolido, linkDiscreto } from '../ui/estilos'
import { useToast } from '../Toast'

/** A barra do próximo evento começa a encher quando faltam 2 h. */
const JANELA_MIN = 120

interface Props {
  eventos: StudyEvent[]
  agora: Date
  /** `comOrigem = false` quando não há card na grade de onde o modal possa sair. */
  onSelect: (e: StudyEvent, comOrigem?: boolean) => void
  onVerMais: (eventos: StudyEvent[], titulo: string) => void
  className?: string
}

const tituloDia = (offset: number, dia: Date) => {
  if (offset === 0) return 'Hoje'
  if (offset === 1) return 'Amanhã'
  if (offset === -1) return 'Ontem'
  return capitalize(fmtPt(dia, 'EEEE').replace('-feira', ''))
}

/** "Aula de Banco de Dados"; provas usam o próprio título. */
const nomeEvento = (e: StudyEvent) => (e.type === 'prova' ? e.title : `${EVENT_TYPES[e.type].label} de ${e.subjectName}`)

/** Agenda compacta do dia: próximo evento em destaque e uma linha por evento. */
export function HojeCard({ eventos, agora, onSelect, onVerMais, className = '' }: Props) {
  const toast = useToast()
  const [offset, setOffset] = useState(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  const dia = useMemo(() => addDays(agora, offset), [agora, offset])
  const doDia = useMemo(
    () => eventos.filter((e) => isSameDay(e.start, dia)).sort((a, b) => a.start.getTime() - b.start.getTime()),
    [eventos, dia],
  )
  const ehHoje = isToday(dia)
  const proximo = ehHoje ? doDia.find((e) => e.start > agora) : undefined

  // Abre posicionado perto da hora atual (ou do primeiro evento, em outros dias).
  const diaKey = dia.toDateString()
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const alvo = ehHoje ? timeToPx(agora) : doDia[0] ? timeToPx(doDia[0].start) : 0
    el.scrollTop = Math.max(0, alvo - HOUR_HEIGHT)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [diaKey])

  return (
    // No desktop, `h-full` acompanha a altura da linha do grid (até o fim do card Matérias).
    <section aria-labelledby="hoje-titulo" className={`flex flex-col gap-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h2 id="hoje-titulo" className="mr-auto text-base font-semibold text-slate-900 dark:text-white">
          {tituloDia(offset, dia)}
          <span className="font-normal text-slate-600 dark:text-slate-300"> · {fmtPt(dia, 'd MMM').replace('.', '')}</span>
        </h2>
        <div className="flex items-center">
          <button type="button" className={botaoIcone} onClick={() => setOffset((o) => o - 1)} aria-label="Dia anterior" title="Dia anterior">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" className={botaoIcone} onClick={() => setOffset((o) => o + 1)} aria-label="Próximo dia" title="Próximo dia">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <Link to="/calendario" className={`${linkDiscreto} w-full`}>
          Ver semana <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {proximo && <ProximoEvento evento={proximo} agora={agora} onSelect={onSelect} />}

      {/* Linha do tempo do dia (7h–23h): ocupa o resto da coluna e rola aqui dentro. */}
      {/* layoutScroll: o modal mede o card de origem considerando a rolagem. */}
      <motion.div ref={scrollRef} layoutScroll className={`${cardSolido} h-[32rem] overflow-y-auto py-3 pr-3 lg:h-auto lg:min-h-0 lg:flex-1`}>
        <div className="grid grid-cols-[3rem_minmax(0,1fr)]">
          <HourLabels />
          <DayColumn
            day={dia}
            events={doDia}
            now={agora}
            onSelect={onSelect}
            onVerMais={onVerMais}
            dimPast
            emptyContent={
              <div className="absolute inset-x-3 top-6 flex flex-col items-center gap-3 rounded-2xl bg-white/95 px-4 py-6 text-center shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-900/95 dark:ring-white/10">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Dia livre</p>
                <button type="button" onClick={() => toast('Em breve: Agente Tutor')} className={botaoSecundario}>
                  <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Planejar estudo
                </button>
              </div>
            }
          />
        </div>
      </motion.div>
    </section>
  )
}

function ProximoEvento({ evento, agora, onSelect }: { evento: StudyEvent; agora: Date; onSelect: (e: StudyEvent, comOrigem?: boolean) => void }) {
  const { growBar } = useMotionPresets()
  const faltam = differenceInMinutes(evento.start, agora)
  const pct = Math.round(Math.max(0, Math.min(1, 1 - faltam / JANELA_MIN)) * 100)

  return (
    <GlassPanel
      as="button"
      type="button"
      // Sem origem: o card deste evento na linha do tempo pode estar fora da área visível.
      onClick={() => onSelect(evento, false)}
      className="block w-full rounded-2xl p-4 text-left transition-colors hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:hover:bg-slate-900/60"
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent-700 dark:text-accent-300">Próximo</span>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900 dark:text-white">{tempoAte(evento.start, agora)}</span>
      </span>
      <span className="mt-1.5 block truncate text-sm font-semibold text-slate-900 dark:text-white" title={nomeEvento(evento)}>
        {nomeEvento(evento)}
      </span>
      <span className="block truncate text-xs text-slate-600 dark:text-slate-300">
        {evento.subjectName} · {fmtTime(evento.start)}
      </span>
      <span
        className="mt-3 block h-1 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Começa ${tempoAte(evento.start, agora)}`}
      >
        <motion.span className="block h-full rounded-full bg-accent-600 dark:bg-accent-400" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={growBar(0)} />
      </span>
    </GlassPanel>
  )
}

