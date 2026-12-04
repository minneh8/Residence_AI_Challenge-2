import { motion } from 'motion/react'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { useMotionPresets } from '../../lib/motion'
import { TONES } from '../../lib/tones'
import { DIFICULDADE_INFO, fmtNota } from '../../utils/desempenho'
import type { Panorama } from '../../utils/panorama'
import { BalaoAgente } from '../ui/BalaoAgente'
import { cardSolido, textoVazio } from '../ui/estilos'

/** Para onde vai seu tempo: % das horas do período por matéria. */
export function TempoEstudo({ tempo }: { tempo: Panorama['tempo'] }) {
  const { growBar } = useMotionPresets()
  const total = tempo.linhas.reduce((s, l) => s + l.horas, 0)

  return (
    <section aria-labelledby="tempo-titulo" className={`${cardSolido} flex h-full flex-col p-5 sm:p-6`}>
      <h2 id="tempo-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
        Para onde vai seu tempo
      </h2>
      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{fmtNota(total)} h de estudo no período</p>

      {tempo.linhas.length === 0 ? (
        <p className={`mt-4 ${textoVazio}`}>Nenhuma hora de estudo registrada no período.</p>
      ) : (
        <ul className="mt-4 space-y-3.5">
          {tempo.linhas.map((l, i) => {
            const info = DIFICULDADE_INFO[l.dificuldade]
            return (
              <li key={l.materiaId}>
                <div className="flex items-center gap-2 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-900 dark:text-slate-100">{l.materia.nome}</span>
                  <span className="shrink-0 font-semibold tabular-nums text-slate-900 dark:text-white">{l.pct}%</span>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${TONES[info.tone].chip}`}>{info.label}</span>
                </div>
                <div
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/10"
                  role="img"
                  aria-label={`${l.materia.nome}: ${l.pct}% do tempo, ${fmtNota(l.horas)} horas`}
                >
                  <motion.div
                    className={`h-full rounded-full ${MATERIA_CORES[l.materia.cor].strip}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${l.pct}%` }}
                    transition={growBar(i)}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {tempo.insight && (
        <div className="mt-5">
          <BalaoAgente>{tempo.insight}</BalaoAgente>
        </div>
      )}
    </section>
  )
}
