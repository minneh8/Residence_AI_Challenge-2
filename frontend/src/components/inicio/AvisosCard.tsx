import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock, Coffee, FileText, RotateCcw, X, type LucideIcon } from 'lucide-react'
import type { Materia } from '../../data/mock'
import type { StudyEvent } from '../../types'
import { MAX_AVISOS, gerarAvisos, type AcaoAviso, type TipoAviso } from '../../lib/avisos'
import { EVENT_TYPES } from '../../lib/eventTypes'
import { TONES } from '../../lib/tones'
import { useAvisosDispensados } from '../../hooks/useAvisosDispensados'
import { Card } from '../Card'
import { useToast } from '../Toast'

// Reaproveita as cores existentes: tons de status e as cores dos tipos de evento.
const ESTILO: Record<TipoAviso, { icon: LucideIcon; cor: string }> = {
  'prazo-hoje': { icon: Clock, cor: TONES.vermelho.chip },
  prova: { icon: AlertCircle, cor: TONES.vermelho.chip },
  'prazo-amanha': { icon: Clock, cor: TONES.ambar.chip },
  revisao: { icon: RotateCcw, cor: EVENT_TYPES.revisao.badge },
  material: { icon: FileText, cor: TONES.azul.chip },
  'bem-estar': { icon: Coffee, cor: EVENT_TYPES.estudo.badge },
}

interface Props {
  eventos: StudyEvent[]
  materias: Materia[]
  agora: Date
}

// Tamanhos de texto do card: text-sm (título, frases e ações) e text-xs (contador).
export function AvisosCard({ eventos, materias, agora }: Props) {
  const navigate = useNavigate()
  const toast = useToast()
  const { dispensados, dispensar } = useAvisosDispensados()

  const avisos = useMemo(
    () => gerarAvisos(eventos, materias, agora).filter((a) => !dispensados.has(a.id)).slice(0, MAX_AVISOS),
    [eventos, materias, agora, dispensados],
  )

  const executar = (acao: AcaoAviso) => ('to' in acao ? navigate(acao.to) : toast(acao.toast))

  return (
    <Card
      className="h-full"
      title={
        <span className="flex items-center gap-2">
          Avisos
          {avisos.length > 0 && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-700 dark:bg-slate-700 dark:text-slate-200">
              {avisos.length}
            </span>
          )}
        </span>
      }
    >
      {avisos.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
          <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <p className="text-sm text-slate-600 dark:text-slate-400">Nada urgente hoje. Bom momento para adiantar o estudo.</p>
        </div>
      ) : (
        <ul className="-mx-2 space-y-1">
          {avisos.map((a) => {
            const { icon: Icon, cor } = ESTILO[a.tipo]
            return (
              <li key={a.id} className="group flex items-center gap-3 rounded-xl px-2 py-2.5">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${cor}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="min-w-0 flex-1 text-sm leading-snug text-slate-800 dark:text-slate-200">{a.texto}</p>
                {a.acao && (
                  <button
                    type="button"
                    onClick={() => executar(a.acao!)}
                    className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300 dark:hover:bg-blue-500/15"
                  >
                    {a.acao.label}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dispensar(a.id)}
                  aria-label={`Dispensar aviso: ${a.texto}`}
                  title="Dispensar"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 opacity-70 transition hover:bg-slate-100 hover:text-slate-700 hover:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
