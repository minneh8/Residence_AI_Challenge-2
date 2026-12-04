import { useState } from 'react'
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { LineChart as IconeGrafico } from 'lucide-react'
import { FONTE_INFO, useCoresDesempenho, type Fonte } from '../../lib/fontes'
import { MEDIA_APROVACAO, type PontoEvolucao } from '../../utils/desempenho'
import { useReduzirMovimento } from '../../lib/motion'
import { GlassPanel } from '../ui/GlassPanel'
import { TooltipEvolucao } from './TooltipEvolucao'

interface Props {
  serie: PontoEvolucao[]
  subtitulo: string
}

/** Destaque da tela: Glaux (área azul clara) e Professor (pontos amarelos ligados), em 0–10. */
export function GraficoEvolucao({ serie, subtitulo }: Props) {
  const cores = useCoresDesempenho()
  const reduzir = useReduzirMovimento()
  const [visivel, setVisivel] = useState({ glaux: true, professor: true })
  const alternar = (f: Fonte) => setVisivel((v) => ({ ...v, [f]: !v[f] }))

  const vazio = serie.every((p) => p.glaux === null && p.professor === null)

  return (
    <GlassPanel as="section" aria-labelledby="evolucao-titulo" className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 id="evolucao-titulo" className="text-lg font-semibold text-slate-900 dark:text-white">
            Sua evolução
          </h2>
          <p className="mt-0.5 text-sm text-slate-700 dark:text-slate-300">{subtitulo}</p>
        </div>

        {/* Legenda clicável: esconde/mostra cada linha. */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Linhas do gráfico">
          {(['glaux', 'professor'] as Fonte[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => alternar(f)}
              aria-pressed={visivel[f]}
              title={visivel[f] ? `Esconder ${FONTE_INFO[f].label}` : `Mostrar ${FONTE_INFO[f].label}`}
              className={`glass-subtle flex h-8 items-center gap-2 rounded-full px-3 text-xs font-semibold text-slate-800 transition-opacity duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-100 ${
                visivel[f] ? '' : 'opacity-50'
              }`}
            >
              <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: cores[f].linha }} aria-hidden="true" />
              {FONTE_INFO[f].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 h-[300px]">
        {vazio ? (
          <div className="grid h-full place-items-center text-center">
            <div className="flex flex-col items-center gap-2">
              <IconeGrafico className="h-6 w-6 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Ainda não há notas neste período</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={serie}
              margin={{ top: 10, right: 12, bottom: 0, left: -18 }}
              accessibilityLayer
              title="Evolução semanal: acertos no Glaux e notas do professor, em escala de 0 a 10"
            >
              <defs>
                <linearGradient id="area-glaux" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={cores.glaux.linha} stopOpacity={0.15} />
                  <stop offset="100%" stopColor={cores.glaux.linha} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={cores.grade} />
              <XAxis
                dataKey="rotulo"
                tick={{ fill: cores.eixo, fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                interval="preserveStartEnd"
                minTickGap={16}
              />
              <YAxis domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tick={{ fill: cores.eixo, fontSize: 12 }} tickLine={false} axisLine={false} />
              <ReferenceLine
                y={MEDIA_APROVACAO}
                stroke={cores.aprovacao}
                strokeDasharray="6 4"
                label={{ value: 'Média para aprovação', position: 'insideBottomRight', fill: cores.eixo, fontSize: 11 }}
              />
              <Tooltip
                cursor={{ stroke: cores.aprovacao, strokeOpacity: 0.4 }}
                content={(props) => <TooltipEvolucao active={props.active} payload={props.payload as never} visivel={visivel} />}
              />
              <Area
                type="monotone"
                dataKey="glaux"
                name="Glaux"
                hide={!visivel.glaux}
                stroke={cores.glaux.linha}
                strokeWidth={2.5}
                fill="url(#area-glaux)"
                dot={false}
                activeDot={{ r: 5, fill: cores.glaux.linha, stroke: cores.fundo, strokeWidth: 2 }}
                isAnimationActive={!reduzir}
                animationDuration={800}
                animationEasing="ease-out"
              />
              <Line
                type="monotone"
                dataKey="professor"
                name="Professor"
                hide={!visivel.professor}
                connectNulls
                stroke={cores.professor.linha}
                strokeWidth={2.5}
                dot={{ r: 5, fill: cores.professor.linha, stroke: cores.fundo, strokeWidth: 2 }}
                activeDot={{ r: 7, fill: cores.professor.linha, stroke: cores.fundo, strokeWidth: 2 }}
                isAnimationActive={!reduzir}
                animationDuration={800}
                animationEasing="ease-out"
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </GlassPanel>
  )
}
