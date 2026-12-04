import { motion } from 'motion/react'
import { toneAcerto } from '../../../lib/materias'
import { useMotionPresets } from '../../../lib/motion'
import { TONES } from '../../../lib/tones'

const TAMANHO = 88
const TRACO = 7
const RAIO = (TAMANHO - TRACO) / 2

/** Anel com o acerto geral. A cor segue a faixa e ele se preenche ao abrir a tela. */
export function ProgressRing({ pct }: { pct: number | null }) {
  const { growBar } = useMotionPresets()
  const tone = pct === null ? null : TONES[toneAcerto(pct)]
  const rotulo = pct === null ? 'Acerto geral: ainda sem questões respondidas' : `Acerto geral: ${pct}%`

  return (
    <div className="relative h-[88px] w-[88px] shrink-0" role="img" aria-label={rotulo}>
      <svg viewBox={`0 0 ${TAMANHO} ${TAMANHO}`} className="h-full w-full -rotate-90" aria-hidden="true">
        <circle
          cx={TAMANHO / 2}
          cy={TAMANHO / 2}
          r={RAIO}
          fill="none"
          strokeWidth={TRACO}
          className="stroke-slate-900/[0.08] dark:stroke-white/10"
        />
        {tone && pct! > 0 && (
          <motion.circle
            cx={TAMANHO / 2}
            cy={TAMANHO / 2}
            r={RAIO}
            fill="none"
            strokeWidth={TRACO}
            strokeLinecap="round"
            className={tone.stroke}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: pct! / 100 }}
            transition={growBar(0)}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <span className={`text-xl font-semibold leading-none tabular-nums ${tone?.text ?? 'text-slate-600 dark:text-slate-300'}`}>
          {pct === null ? '—' : `${pct}%`}
        </span>
        <span className="mt-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">acertos</span>
      </div>
    </div>
  )
}
