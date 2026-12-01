import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { addWeeks, subWeeks } from 'date-fns'
import type { StudyEvent, ViewId } from '../types'
import { getEventos } from '../services/api'
import { sameWeek } from '../lib/time'
import { useNow } from '../hooks/useNow'
import { useAsync } from '../hooks/useAsync'
import { Header } from '../components/Header'
import { MiniCalendar } from '../components/MiniCalendar'
import { WeekSummary } from '../components/WeekSummary'
import { StudyLoad } from '../components/StudyLoad'
import { WeekView } from '../components/WeekView'
import { EventPanel } from '../components/EventPanel'
import { Placeholder } from '../components/Placeholder'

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
  const [selected, setSelected] = useState<StudyEvent | null>(null)

  const { data } = useAsync(getEventos, [])
  const events = data ?? NO_EVENTS
  const weekEvents = useMemo(() => events.filter((e) => sameWeek(e.start, anchor)), [events, anchor])
  const closePanel = useCallback(() => setSelected(null), [])

  // Vindo do detalhe de uma matéria: abre o evento clicado.
  const eventoId = (location.state as { eventoId?: string } | null)?.eventoId
  useEffect(() => {
    if (!eventoId || !data) return
    const ev = data.find((e) => e.id === eventoId)
    if (ev) {
      setAnchor(ev.start)
      setView('semana')
      setSelected(ev)
    }
    navigate('.', { replace: true, state: null })
  }, [eventoId, data, navigate])

  return (
    <>
      <Header
        anchor={anchor}
        weekCount={weekEvents.length}
        view={view}
        onViewChange={setView}
        onToday={() => setAnchor(new Date())}
        onPrev={() => setAnchor((a) => subWeeks(a, 1))}
        onNext={() => setAnchor((a) => addWeeks(a, 1))}
      />
      <div className="flex min-h-0 flex-1 gap-6 px-6 pb-6">
        <aside className="hidden w-[300px] shrink-0 flex-col gap-4 overflow-y-auto pb-1 lg:flex" aria-label="Resumo">
          <MiniCalendar anchor={anchor} events={events} onSelectDay={setAnchor} />
          <WeekSummary events={weekEvents} />
          <StudyLoad events={weekEvents} />
        </aside>
        <main className="min-w-0 flex-1">
          {view === 'semana' ? (
            <WeekView anchor={anchor} events={weekEvents} now={now} onSelect={setSelected} />
          ) : (
            <Placeholder
              title={`Visualização "${VIEW_LABELS[view]}"`}
              detail="Em construção. Neste protótipo, só a visualização por semana está disponível."
            />
          )}
        </main>
      </div>
      <EventPanel event={selected} onClose={closePanel} />
    </>
  )
}
