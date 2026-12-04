import { memo, useLayoutEffect, useRef, useState } from 'react'
import type { StudyEvent } from '../types'
import { MiniCalendar, type Densidade } from './MiniCalendar'
import { WeekSummary } from './WeekSummary'
import { StudyLoad } from './StudyLoad'

/** gap-3 entre os cards. */
const GAP = 12
/**
 * Altura que o mini calendário ganha ao voltar de um nível de densidade (até 6 semanas):
 * nível 1 → 0 devolve os pontinhos (1 + 4 px por semana); 2 → 1 devolve as células de 28 px (+4 px).
 */
const ECONOMIA: Record<Densidade, number> = { 0: 0, 1: 6 * 5, 2: 6 * 4 }

interface Props {
  anchor: Date
  events: StudyEvent[]
  weekEvents: StudyEvent[]
  onSelectDay: (d: Date) => void
}

/**
 * Coluna esquerda do calendário: mini calendário, resumo da semana e carga de estudos,
 * inteiros na altura da tela, sem rolagem. Se não couber, só o mini calendário encolhe
 * (primeiro some com os pontinhos, depois diminui as células); a carga de estudos nunca.
 */
export const ColunaCalendario = memo(function ColunaCalendario({ anchor, events, weekEvents, onSelectDay }: Props) {
  const colunaRef = useRef<HTMLElement>(null)
  const miniRef = useRef<HTMLElement>(null)
  const resumoRef = useRef<HTMLDivElement>(null)
  const cargaRef = useRef<HTMLDivElement>(null)
  const [densidade, setDensidade] = useState<Densidade>(0)

  useLayoutEffect(() => {
    const coluna = colunaRef.current
    const mini = miniRef.current
    const resumo = resumoRef.current
    const carga = cargaRef.current
    if (!coluna || !mini || !resumo || !carga) return

    const medir = () => {
      const disponivel = coluna.clientHeight
      if (disponivel === 0) return // coluna escondida (< 1024 px)
      // Altura natural (o card do mini calendário não é espremido: quem recorta é o wrapper).
      const natural = mini.offsetHeight + resumo.offsetHeight + carga.offsetHeight + 2 * GAP
      // Um nível por medição; a mudança de tamanho do mini calendário dispara a próxima.
      setDensidade((d) => {
        if (natural > disponivel && d < 2) return (d + 1) as Densidade
        if (d > 0 && natural + ECONOMIA[d] <= disponivel) return (d - 1) as Densidade
        return d
      })
    }

    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(coluna)
    ro.observe(mini)
    return () => ro.disconnect()
  }, [])

  return (
    <aside ref={colunaRef} className="hidden min-h-0 w-[300px] shrink-0 flex-col gap-3 lg:flex" aria-label="Resumo">
      {/* Único que pode encolher. -m-1/p-1: o recorte não come a sombra do card. */}
      <div className="-m-1 min-h-0 shrink overflow-hidden rounded-[20px] p-1">
        <MiniCalendar ref={miniRef} anchor={anchor} events={events} onSelectDay={onSelectDay} densidade={densidade} />
      </div>
      <div ref={resumoRef} className="shrink-0">
        <WeekSummary events={weekEvents} />
      </div>
      <div ref={cargaRef} className="shrink-0">
        <StudyLoad events={weekEvents} />
      </div>
    </aside>
  )
})
