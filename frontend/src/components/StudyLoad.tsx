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

export function StudyLoad({ events }: { events: StudyEvent[] }) {
  const hours = events.reduce((sum, e) => sum + durationHours(e.start, e.end), 0)
  const pct = Math.min(100, Math.round((hours / CAPACITY_HOURS) * 100))
  const level = pct > 75 ? LEVELS.alta : pct < 50 ? LEVELS.baixa : LEVELS.media
  const Icon = level.icon

  return (
    <Card
      title="Carga de estudos"
      action={<span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${level.tone.chip}`}>{level.badge}</span>}
    >
      <div className="flex items-baseline justify-between">
        <p>
          <span className="text-2xl font-bold tabular-nums">{Math.round(hours)}h</span>
          <span className="ml-1 text-sm text-slate-600 dark:text-slate-400">de {CAPACITY_HOURS}h disponíveis</span>
        </p>
        <span className="text-sm font-semibold tabular-nums text-slate-700 dark:text-slate-300">{pct}%</span>
      </div>

      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Carga de estudos da semana"
      >
        <div className={`h-full rounded-full transition-all duration-500 ${level.tone.bar}`} style={{ width: `${pct}%` }} />
      </div>

      <div className={`mt-4 flex gap-2.5 rounded-xl p-3 text-sm leading-snug transition-colors duration-200 ${level.tone.box}`}>
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>{level.message}</p>
      </div>
    </Card>
  )
}
