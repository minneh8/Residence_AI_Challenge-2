import { PencilLine } from 'lucide-react'
import { toneAcerto } from '../../lib/materias'
import { TONES } from '../../lib/tones'
import type { TopicoRevisar } from '../../utils/desempenho'
import { cardSolido, textoVazio } from '../ui/estilos'
import { useNavigate } from 'react-router-dom'
import { rotaExercicios } from '../../lib/rotas'

/** Os 5 tópicos com menos acertos (de todas as matérias ou só da filtrada). */
export function TopicosRevisar({ topicos }: { topicos: TopicoRevisar[] }) {
  const navigate = useNavigate()
  return (
    <section aria-labelledby="topicos-titulo" className={`${cardSolido} p-5 sm:p-6`}>
      <h2 id="topicos-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
        Tópicos para revisar
      </h2>
      {topicos.length === 0 ? (
        <p className={`mt-4 ${textoVazio}`}>Ainda não há questões respondidas.</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-900/[0.06] dark:divide-white/[0.08]">
          {topicos.map((t) => (
            <li key={`${t.materia.id}-${t.nome}`} className="flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{t.nome}</p>
                <p className="truncate text-xs text-slate-600 dark:text-slate-400">{t.materia.nome}</p>
              </div>
              <span className={`shrink-0 text-sm font-semibold tabular-nums ${TONES[toneAcerto(t.acertos)].text}`}>{t.acertos}%</span>
              <button
                type="button"
                onClick={() => navigate(rotaExercicios(t.materia.id, t.nome))}
                aria-label={`Praticar ${t.nome}`}
                className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-900/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-white/15 dark:text-slate-100 dark:hover:bg-white/10"
              >
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" /> Praticar
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
