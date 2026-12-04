import { motion } from 'motion/react'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { toneAcerto, topicosPorAcerto } from '../../lib/materias'
import { useMotionPresets } from '../../lib/motion'
import { fmtPt } from '../../lib/time'
import { TONES } from '../../lib/tones'
import { JANELA_AVALIACOES, PREPARO_BAIXO, type ProximaAvaliacao } from '../../utils/panorama'
import { cardSolido, textoVazio } from '../ui/estilos'
import { useNavigate } from 'react-router-dom'
import { rotaResumos } from '../../lib/rotas'

/** O que vem pela frente: avaliações dos próximos 14 dias e o nível de preparo. */
export function ProximasAvaliacoes({ avaliacoes }: { avaliacoes: ProximaAvaliacao[] }) {
  const navigate = useNavigate()
  return (
    <section aria-labelledby="proximas-titulo" className={`${cardSolido} flex h-full flex-col p-5 sm:p-6`}>
      <h2 id="proximas-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
        Próximas avaliações
      </h2>
      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">Próximos {JANELA_AVALIACOES} dias · o anel mostra seus acertos nos tópicos cobrados</p>

      {avaliacoes.length === 0 ? (
        <p className={`mt-4 ${textoVazio}`}>Nenhuma avaliação nos próximos {JANELA_AVALIACOES} dias.</p>
      ) : (
        <ol className="relative mt-4 space-y-1 before:absolute before:bottom-3 before:left-[1.6rem] before:top-3 before:w-px before:bg-slate-900/10 dark:before:bg-white/10">
          {avaliacoes.map((a, i) => {
            const data = new Date(a.data)
            const baixo = a.preparo !== null && a.preparo < PREPARO_BAIXO
            return (
              <li key={a.id} className="relative flex items-center gap-3 py-2">
                <div className="relative z-10 w-[3.2rem] shrink-0 rounded-xl bg-white py-1 text-center ring-1 ring-slate-900/10 dark:bg-slate-900 dark:ring-white/10">
                  <p className="text-[11px] font-medium uppercase text-slate-500 dark:text-slate-400">{fmtPt(data, 'MMM').replace('.', '')}</p>
                  <p className="text-base font-semibold leading-tight tabular-nums text-slate-900 dark:text-white">{fmtPt(data, 'd')}</p>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{a.nome}</p>
                  <p className="flex items-center gap-1.5 truncate text-xs text-slate-600 dark:text-slate-400">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${MATERIA_CORES[a.materia.cor].strip}`} aria-hidden="true" />
                    <span className="truncate">{a.materia.nome}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{a.dias <= 0 ? 'hoje' : a.dias === 1 ? 'amanhã' : `em ${a.dias} dias`}</span>
                  </p>
                </div>
                <AnelPreparo pct={a.preparo} index={i} />
                {baixo && (
                  <button
                    type="button"
                    onClick={() => navigate(rotaResumos(a.materia.id, { gerar: true, tema: topicosPorAcerto(a.materia)[0]?.nome ?? a.nome }))}
                    aria-label={`Revisar para ${a.nome} de ${a.materia.nome}`}
                    className="h-8 shrink-0 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-900/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-white/15 dark:text-slate-100 dark:hover:bg-white/10"
                  >
                    Revisar
                  </button>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

const T = 36
const TRACO = 4
const R = (T - TRACO) / 2

function AnelPreparo({ pct, index }: { pct: number | null; index: number }) {
  const { growBar } = useMotionPresets()
  const tone = pct === null ? null : TONES[toneAcerto(pct)]
  return (
    <div className="relative h-9 w-9 shrink-0" role="img" aria-label={pct === null ? 'Preparo: sem dados' : `Preparo: ${pct}% de acertos`}>
      <svg viewBox={`0 0 ${T} ${T}`} className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx={T / 2} cy={T / 2} r={R} fill="none" strokeWidth={TRACO} className="stroke-slate-900/[0.08] dark:stroke-white/10" />
        {tone && pct! > 0 && (
          <motion.circle
            cx={T / 2}
            cy={T / 2}
            r={R}
            fill="none"
            strokeWidth={TRACO}
            strokeLinecap="round"
            className={tone.stroke}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: pct! / 100 }}
            transition={growBar(index)}
          />
        )}
      </svg>
      <span className={`absolute inset-0 grid place-items-center text-[10px] font-bold tabular-nums ${tone?.text ?? 'text-slate-500'}`} aria-hidden="true">
        {pct === null ? '—' : pct}
      </span>
    </div>
  )
}
