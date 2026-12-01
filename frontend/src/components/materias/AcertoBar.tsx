import type { ReactNode } from 'react'
import { toneAcerto } from '../../lib/materias'
import { TONES } from '../../lib/tones'

interface Props {
  label: string
  pct: number
  /** Conteúdo extra ao lado do rótulo (ex.: link "Praticar este tópico") */
  extra?: ReactNode
}

/** Barra de acertos com as faixas verde (≥ 75%), âmbar (60–74%) e vermelha (< 60%). */
export function AcertoBar({ label, pct, extra }: Props) {
  const tone = TONES[toneAcerto(pct)]
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-3">
          <span className="text-slate-700 dark:text-slate-300">{label}</span>
          {extra}
        </span>
        <span className={`font-semibold tabular-nums ${tone.text}`}>{pct}%</span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}: ${pct}%`}
      >
        <div className={`h-full rounded-full transition-all duration-500 ${tone.bar}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
