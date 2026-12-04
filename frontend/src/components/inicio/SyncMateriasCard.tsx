import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react'
import type { Materia } from '../../data/mock'
import type { EstadoGeral, EstadoLinha } from '../../hooks/useSincronizacao'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { tempoRelativo } from '../../lib/time'
import { cardSolido } from '../ui/estilos'

interface Props {
  materias: Materia[]
  agora: Date
  geral: EstadoGeral
  linhas: Record<string, EstadoLinha>
  onSincronizar: (id: string) => void
}

// Tamanhos de texto do card: text-sm (título e nomes) e text-xs (detalhes).
export function SyncMateriasCard({ materias, agora, geral, linhas, onSincronizar }: Props) {
  const geralRodando = geral.fase === 'sincronizando'
  const materiaDaGeral = geralRodando ? geral.progresso?.materia : undefined

  return (
    <section aria-labelledby="sync-materias-titulo" className={`${cardSolido} p-5`}>
      <h2 id="sync-materias-titulo" className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">
        Matérias
      </h2>
      <ul className="-mx-2 space-y-0.5">
        {materias.map((m) => {
          const linha = linhas[m.id]
          const girando = linha?.fase === 'sincronizando' || materiaDaGeral === m.nome
          const erro = linha?.fase === 'erro' ? linha.mensagem : null
          const sucesso = linha?.fase === 'sucesso'
          const bloqueado = geralRodando || linha?.fase === 'sincronizando'
          const tooltip = erro ?? `Sincronizar ${m.nome}`

          return (
            <li key={m.id} className="flex items-center gap-3 rounded-xl px-2 py-2">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${MATERIA_CORES[m.cor].strip}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <Link
                  to={`/materias/${m.id}`}
                  className="block truncate rounded text-sm font-medium text-slate-900 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-100"
                  title={m.nome}
                >
                  {m.nome}
                </Link>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {girando ? 'sincronizando…' : `atualizada ${tempoRelativo(m.ultimaSincronizacao, agora)}`}
                </p>
              </div>
              {m.novosMateriais > 0 && (
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold bg-accent-soft text-accent-ink`}>
                  {m.novosMateriais} {m.novosMateriais === 1 ? 'novo' : 'novos'}
                </span>
              )}
              <button
                type="button"
                onClick={() => onSincronizar(m.id)}
                disabled={bloqueado}
                aria-label={tooltip}
                title={tooltip}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-500 transition-colors hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                {sucesso ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : erro && !girando ? (
                  <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
                ) : (
                  <RefreshCw className={`h-4 w-4 ${girando ? 'animate-spin' : ''}`} aria-hidden="true" />
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
