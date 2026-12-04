import { useState } from 'react'
import { CalendarCheck } from 'lucide-react'
import { capitalize, fmtPt } from '../../lib/time'
import { fmtNota } from '../../utils/desempenho'
import type { DiaHeatmap, Panorama } from '../../utils/panorama'
import { cardSolido } from '../ui/estilos'

/** Intensidade na cor de destaque do tema atual. */
const NIVEL = [
  'bg-slate-900/[0.06] dark:bg-white/[0.06]',
  'bg-accent/20',
  'bg-accent/45',
  'bg-accent/70',
  'bg-accent',
]

const LINHAS = ['', 'seg', '', 'qua', '', 'sex', '']

const dataDe = (dia: string) => {
  const [a, m, d] = dia.split('-').map(Number)
  return new Date(a, m - 1, d)
}

/** Heatmap das últimas 12 semanas (um quadrado por dia). */
export function Constancia({ constancia }: { constancia: Panorama['constancia'] }) {
  const [foco, setFoco] = useState<DiaHeatmap | null>(null)
  const textoDia = (d: DiaHeatmap) =>
    `${capitalize(fmtPt(dataDe(d.dia), "EEE, d 'de' MMM").replace('.', ''))} · ${d.horas === 0 ? 'sem estudo' : `${fmtNota(d.horas)} h`}`

  return (
    <section aria-labelledby="constancia-titulo" className={`${cardSolido} flex h-full flex-col p-5 sm:p-6`}>
      <h2 id="constancia-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
        Constância
      </h2>
      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">Últimas 12 semanas · {constancia.totalHoras} h no total</p>

      <div className="mt-4 overflow-x-auto pb-1">
        <div className="relative inline-flex gap-2">
          <div className="grid grid-rows-7 gap-1 pt-0 text-[10px] leading-none text-slate-500 dark:text-slate-400" aria-hidden="true">
            {LINHAS.map((l, i) => (
              <span key={i} className="flex h-3.5 items-center sm:h-4">
                {l}
              </span>
            ))}
          </div>
          <div className="flex gap-1" role="grid" aria-label="Horas de estudo por dia" onMouseLeave={() => setFoco(null)}>
            {constancia.semanas.map((semana, s) => (
              <div key={s} className="grid grid-rows-7 gap-1" role="row">
                {semana.map((d) =>
                  d.futuro ? (
                    <span key={d.dia} className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  ) : (
                    <span
                      key={d.dia}
                      role="gridcell"
                      tabIndex={0}
                      aria-label={textoDia(d)}
                      onMouseEnter={() => setFoco(d)}
                      onFocus={() => setFoco(d)}
                      onBlur={() => setFoco(null)}
                      className={`h-3.5 w-3.5 rounded-[4px] outline-none ring-accent-500 focus-visible:ring-2 sm:h-4 sm:w-4 ${NIVEL[d.nivel]} ${
                        foco?.dia === d.dia ? 'ring-2' : ''
                      }`}
                    />
                  ),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip do dia (hover ou foco) e legenda */}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <p className="min-h-[1rem] font-medium text-slate-700 dark:text-slate-300" aria-live="polite">
          {foco ? textoDia(foco) : <span className="text-slate-500 dark:text-slate-400">Passe o mouse num dia para ver as horas</span>}
        </p>
        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400" aria-hidden="true">
          menos
          {NIVEL.map((c, i) => (
            <span key={i} className={`h-3 w-3 rounded-[3px] ${c}`} />
          ))}
          mais
        </span>
      </div>

      <div className="mt-4 space-y-1 border-t border-slate-900/[0.06] pt-4 text-sm dark:border-white/[0.08]">
        <p className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
          <CalendarCheck className="h-4 w-4 shrink-0 text-accent-700 dark:text-accent-300" aria-hidden="true" />
          {constancia.diasFortes}
        </p>
        <p className="pl-6 font-semibold text-slate-900 dark:text-white">{constancia.diaMaisProdutivo}</p>
      </div>
    </section>
  )
}
