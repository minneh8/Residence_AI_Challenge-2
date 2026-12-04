import { memo } from 'react'
import { Coffee, Leaf, Sparkles } from 'lucide-react'
import type { StudyEvent } from '../types'
import { durationHours } from '../lib/time'
import { TONES } from '../lib/tones'
import { Card } from './Card'

/** Horas semanais que o aluno disse ter disponíveis (fictício). */
const CAPACITY_HOURS = 70

const LEVELS = {
  alta: {
    badge: 'Atenção',
    tone: TONES.ambar,
    icon: Coffee,
    message: 'Sua semana está bem cheia. Reserve pausas e durma bem!',
  },
  media: {
    badge: 'Equilibrada',
    tone: TONES.azul,
    icon: Sparkles,
    message: 'Semana equilibrada. Mantenha o ritmo e não esqueça das pausas.',
  },
  baixa: {
    badge: 'Tranquilo',
    tone: TONES.verde,
    icon: Leaf,
    message: 'Semana leve. Bom momento para adiantar conteúdos com calma.',
  },
}

/** Quatro linhas: título + status · horas + % · barra · mensagem (uma linha, tooltip se cortar). */
export const StudyLoad = memo(function StudyLoad({ events }: { events: StudyEvent[] }) {
  const hours = events.reduce((sum, e) => sum + durationHours(e.start, e.end), 0)
  const pct = Math.min(100, Math.round((hours / CAPACITY_HOURS) * 100))
  const level = pct > 75 ? LEVELS.alta : pct < 50 ? LEVELS.baixa : LEVELS.media
  const Icon = level.icon

  return (
    <Card
      title="Carga de estudos"
      action={<span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${level.tone.chip}`}>{level.badge}</span>}
    >
      <div className="flex h-6 items-baseline justify-between">
        <p>
          <span className="text-base font-bold tabular-nums">{Math.round(hours)}h</span>
          <span className="ml-1 text-xs text-slate-600 dark:text-slate-400">de {CAPACITY_HOURS}h</span>
        </p>
        <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">{pct}%</span>
      </div>

      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Carga de estudos da semana"
      >
        {/* scaleX em vez de width: a barra cresce só com transform. */}
        <div
          className={`h-full origin-left rounded-full transition-transform duration-500 ${level.tone.bar}`}
          style={{ transform: `scaleX(${pct / 100})` }}
        />
      </div>

      <p className={`mt-2 flex h-7 items-center gap-2 rounded-lg px-2 text-xs transition-colors duration-200 ${level.tone.box}`} title={level.message}>
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 truncate">{level.message}</span>
      </p>
    </Card>
  )
})
