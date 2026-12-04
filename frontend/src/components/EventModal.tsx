import { memo, useCallback, useRef, useState } from 'react'
import { BookOpenText, CalendarClock, CheckCircle2, Circle, PencilLine, Sparkles } from 'lucide-react'
import type { StudyEvent } from '../types'
import { EVENT_TYPES } from '../lib/eventTypes'
import { MATERIA_CORES } from '../lib/materiaColors'
import { eventoLayoutId } from '../lib/motion'
import { capitalize, fmtPt, fmtRange } from '../lib/time'
import { useModalStore, useModalValor, type ModalStore } from '../hooks/useModalStore'
import { CenterModal } from './ui/CenterModal'
import { useNavigate } from 'react-router-dom'
import { rotaExercicios, rotaResumos } from '../lib/rotas'

export type EventoModalEstado =
  | { tipo: 'evento'; evento: StudyEvent; /** Aberto a partir do card do evento (expande dele). */ comOrigem: boolean }
  | { tipo: 'lista'; titulo: string; eventos: StudyEvent[] }

/**
 * Store do modal de evento + funções estáveis para abrir.
 * A página não assina o store: abrir/fechar não re-renderiza o calendário.
 */
export function useEventoModal() {
  const store = useModalStore<EventoModalEstado>()
  const abrirEvento = useCallback((evento: StudyEvent, comOrigem = true) => store.abrir({ tipo: 'evento', evento, comOrigem }), [store])
  const abrirLista = useCallback((eventos: StudyEvent[], titulo: string) => store.abrir({ tipo: 'lista', eventos, titulo }), [store])
  return { store, abrirEvento, abrirLista }
}

/** Modal central do evento (calendário semanal e "Hoje" do Início). */
export const EventModal = memo(function EventModal({ store }: { store: ModalStore<EventoModalEstado> }) {
  const estado = useModalValor(store)
  const [feitos, setFeitos] = useState<Set<string>>(() => new Set())
  const navigate = useNavigate()
  const ir = (rota: string) => {
    store.fechar()
    navigate(rota)
  }

  // Mantém o conteúdo enquanto o modal faz a animação de saída.
  const ultimo = useRef<EventoModalEstado | null>(null)
  if (estado) ultimo.current = estado
  const exibido = ultimo.current

  const alternarFeito = useCallback((id: string) => {
    setFeitos((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  if (!exibido) return null

  const abrirDaLista = (evento: StudyEvent) => store.abrir({ tipo: 'evento', evento, comOrigem: false })

  if (exibido.tipo === 'lista') {
    return (
      <CenterModal
        open={estado !== null}
        onClose={store.fechar}
        label={exibido.titulo}
        contentKey="lista"
        header={
          <>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">Atividades</p>
            <h2 className="mt-2 text-lg font-semibold leading-snug text-slate-900 dark:text-white">{exibido.titulo}</h2>
          </>
        }
      >
        <ul className="-mx-2 space-y-1">
          {exibido.eventos.map((event) => {
            const cfg = EVENT_TYPES[event.type]
            const Icon = cfg.icon
            return (
              <li key={event.id}>
                <button
                  type="button"
                  onClick={() => abrirDaLista(event)}
                  className="flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-slate-900/[0.05] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:hover:bg-white/[0.08]"
                >
                  <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg ${cfg.badge}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">{event.title}</span>
                    <span className="block text-xs text-slate-600 dark:text-slate-400">
                      {event.subjectName} · {fmtRange(event.start, event.end)}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </CenterModal>
    )
  }

  const { evento, comOrigem } = exibido
  const cfg = EVENT_TYPES[evento.type]
  const Icon = cfg.icon
  const feito = feitos.has(evento.id)

  return (
    <CenterModal
      open={estado !== null}
      onClose={store.fechar}
      label={`${cfg.label}: ${evento.title}`}
      layoutId={comOrigem ? eventoLayoutId(evento.id) : undefined}
      contentKey={`evento-${evento.id}`}
      art={{ nome: evento.subjectName, sigla: evento.subject, cor: MATERIA_CORES[evento.cor].hex }}
      header={
        <>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${cfg.badge}`}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {cfg.label}
          </span>
          <h2 className="mt-3 text-xl font-semibold leading-snug text-slate-900 dark:text-white">{evento.title}</h2>
          <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            {evento.subjectName} <span className="text-slate-500 dark:text-slate-400">· {evento.subject}</span>
          </p>
        </>
      }
      footer={
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => ir(rotaResumos(evento.materiaId))}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-accent-contrast shadow-sm transition-colors hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900"
          >
            <BookOpenText className="h-4 w-4" aria-hidden="true" /> Ver resumo
          </button>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => ir(rotaExercicios(evento.materiaId))}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white/60 text-sm font-medium text-slate-800 transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10"
            >
              <PencilLine className="h-4 w-4" aria-hidden="true" /> Praticar questões
            </button>
            <button
              type="button"
              onClick={() => alternarFeito(evento.id)}
              aria-pressed={feito}
              className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
                feito
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                  : 'border-slate-300 bg-white/60 text-slate-800 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10'
              }`}
            >
              {feito ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4" aria-hidden="true" />}
              {feito ? 'Concluída' : 'Marcar como concluída'}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <dl className="space-y-4 text-sm">
          <div className="flex gap-3">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <div>
              <dt className="sr-only">Data e horário</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">{capitalize(fmtPt(evento.start, "EEEE, d 'de' MMMM"))}</dd>
              <dd className="text-slate-600 dark:text-slate-400">{fmtRange(evento.start, evento.end)}</dd>
            </div>
          </div>
          <div className="flex gap-3">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <div>
              <dt className="sr-only">Origem</dt>
              <dd className="text-slate-700 dark:text-slate-300">{cfg.origin}</dd>
            </div>
          </div>
        </dl>

        <div>
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">Descrição</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{evento.description}</p>
        </div>
      </div>
    </CenterModal>
  )
})
