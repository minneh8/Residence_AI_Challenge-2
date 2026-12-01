import { useEffect, useState } from 'react'
import { BookOpenText, CalendarClock, CheckCircle2, Circle, PencilLine, Sparkles, X } from 'lucide-react'
import type { StudyEvent } from '../types'
import { EVENT_TYPES } from '../lib/eventTypes'
import { capitalize, fmtPt, fmtRange } from '../lib/time'

interface Props {
  event: StudyEvent | null
  onClose: () => void
}

export function EventPanel({ event, onClose }: Props) {
  const [done, setDone] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (!event) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [event, onClose])

  const open = event !== null

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px] transition-opacity duration-200 dark:bg-black/50 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Detalhes da atividade"
        className={`fixed inset-y-0 right-0 z-50 flex w-[400px] max-w-full flex-col bg-white shadow-2xl transition-[transform,background-color] duration-300 dark:bg-slate-800 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {event && <PanelContent event={event} done={done.has(event.id)} onToggleDone={() => {
          setDone((prev) => {
            const next = new Set(prev)
            if (next.has(event.id)) next.delete(event.id)
            else next.add(event.id)
            return next
          })
        }} onClose={onClose} />}
      </aside>
    </>
  )
}

function PanelContent({
  event,
  done,
  onToggleDone,
  onClose,
}: {
  event: StudyEvent
  done: boolean
  onToggleDone: () => void
  onClose: () => void
}) {
  const cfg = EVENT_TYPES[event.type]
  const Icon = cfg.icon

  return (
    <>
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-6 dark:border-slate-700">
        <div className="min-w-0">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${cfg.badge}`}>
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {cfg.label}
          </span>
          <h2 className="mt-3 text-xl font-semibold leading-snug text-slate-900 dark:text-slate-100">{event.title}</h2>
          <p className="mt-1 text-sm font-medium text-slate-700 dark:text-slate-300">
            {event.subjectName} <span className="text-slate-500 dark:text-slate-400">· {event.subject}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
          title="Fechar"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-6">
        <dl className="space-y-4 text-sm">
          <div className="flex gap-3">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <div>
              <dt className="sr-only">Data e horário</dt>
              <dd className="font-medium text-slate-900 dark:text-slate-100">{capitalize(fmtPt(event.start, "EEEE, d 'de' MMMM"))}</dd>
              <dd className="text-slate-600 dark:text-slate-400">{fmtRange(event.start, event.end)}</dd>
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
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Descrição</h3>
          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{event.description}</p>
        </div>
      </div>

      <div className="space-y-2 border-t border-slate-200 p-6 dark:border-slate-700">
        <button
          type="button"
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-slate-800"
        >
          <BookOpenText className="h-4 w-4" aria-hidden="true" /> Ver resumo
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <PencilLine className="h-4 w-4" aria-hidden="true" /> Praticar questões
          </button>
          <button
            type="button"
            onClick={onToggleDone}
            aria-pressed={done}
            className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              done
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'border-slate-300 text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            {done ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <Circle className="h-4 w-4" aria-hidden="true" />}
            {done ? 'Concluída' : 'Marcar como concluída'}
          </button>
        </div>
      </div>
    </>
  )
}
