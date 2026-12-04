import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { addWeeks, subWeeks } from 'date-fns'
import type { StudyEvent, ViewId } from '../types'
import { getEventos } from '../services/api'
import { sameWeek } from '../lib/time'
import { useNow } from '../hooks/useNow'
import { useAsync } from '../hooks/useAsync'
import { Header } from '../components/Header'
import { ColunaCalendario } from '../components/ColunaCalendario'
import { WeekView } from '../components/WeekView'
import { EventModal, useEventoModal } from '../components/EventModal'
import { Placeholder } from '../components/Placeholder'
import { ErroCarregar } from '../components/ui/EstadoTela'

const VIEW_LABELS: Record<ViewId, string> = {
  dia: 'Dia',
  semana: 'Semana',
  mes: 'Mês',
  ano: 'Ano',
  agenda: 'Agenda',
}

const NO_EVENTS: StudyEvent[] = []

export function CalendarioPage() {
  const now = useNow()
  const location = useLocation()
  const navigate = useNavigate()
  const [view, setView] = useState<ViewId>('semana')
  const [anchor, setAnchor] = useState(() => new Date())
  // Estado do modal fora da página: abrir/fechar não re-renderiza o calendário.
  const modal = useEventoModal()
  const { abrirEvento } = modal

  const { data, error, recarregar } = useAsync(getEventos, [])
  const events = data ?? NO_EVENTS
  const weekEvents = useMemo(() => events.filter((e) => sameWeek(e.start, anchor)), [events, anchor])

  // Vindo do detalhe de uma matéria: abre o evento clicado.
  const eventoId = (location.state as { eventoId?: string } | null)?.eventoId
  useEffect(() => {
    if (!eventoId || !data) return
    const ev = data.find((e) => e.id === eventoId)
    if (ev) {
      setAnchor(ev.start)
      setView('semana')
      // Sem card de origem (veio por link): entra com scale + opacidade.
      abrirEvento(ev, false)
    }
    navigate('.', { replace: true, state: null })
  }, [eventoId, data, navigate, abrirEvento])

  const irParaHoje = useCallback(() => setAnchor(new Date()), [])
  const semanaAnterior = useCallback(() => setAnchor((a) => subWeeks(a, 1)), [])
  const proximaSemana = useCallback(() => setAnchor((a) => addWeeks(a, 1)), [])

  return (
    <>
      <Header
        anchor={anchor}
        weekCount={weekEvents.length}
        view={view}
        onViewChange={setView}
        onToday={irParaHoje}
        onPrev={semanaAnterior}
        onNext={proximaSemana}
      />
      <div className="flex min-h-0 flex-1 gap-6 px-6 pb-6">
        <ColunaCalendario anchor={anchor} events={events} weekEvents={weekEvents} onSelectDay={setAnchor} />
        <main className="min-w-0 flex-1">
          {error && !data ? (
            <ErroCarregar erro={error} onTentar={recarregar} />
          ) : view === 'semana' ? (
            <WeekView anchor={anchor} events={weekEvents} now={now} onSelect={abrirEvento} onVerMais={modal.abrirLista} />
          ) : (
            <Placeholder
              title={`Visualização "${VIEW_LABELS[view]}"`}
              detail="Em construção. Neste protótipo, só a visualização por semana está disponível."
            />
          )}
        </main>
      </div>
      <EventModal store={modal.store} />
    </>
  )
}
