import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { Line, LineChart, ReferenceLine, ResponsiveContainer, YAxis } from 'recharts'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { FONTE_INFO, useCoresDesempenho } from '../../lib/fontes'
import { useMotionPresets, useReduzirMovimento } from '../../lib/motion'
import { fmtNota, MEDIA_APROVACAO } from '../../utils/desempenho'
import type { MiniEvolucao, Panorama } from '../../utils/panorama'
import { GraficoEvolucao } from '../desempenho/GraficoEvolucao'
import { cardSolido, linkDiscreto } from '../ui/estilos'

interface Props {
  evolucao: MiniEvolucao[]
  geral: Panorama['evolucaoGeral']
  onSelect: (materiaId: string) => void
}

/** Um mini gráfico por matéria (Glaux e professor) e, sob demanda, a evolução geral. */
export function EvolucaoPorMateria({ evolucao, geral, onSelect }: Props) {
  const { collapse } = useMotionPresets()
  const [aberto, setAberto] = useState(false)

  return (
    <section aria-labelledby="evolucao-materias-titulo">
      <h2 id="evolucao-materias-titulo" className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
        Evolução por matéria
      </h2>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {evolucao.map((e) => (
          <li key={e.materia.id}>
            <MiniCard evolucao={e} onSelect={onSelect} />
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <button type="button" onClick={() => setAberto((v) => !v)} aria-expanded={aberto} aria-controls="evolucao-geral" className={linkDiscreto}>
          {aberto ? 'Esconder evolução geral' : 'Ver evolução geral'}
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${aberto ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        <AnimatePresence initial={false}>
          {aberto && (
            <motion.div id="evolucao-geral" key="geral" variants={collapse} initial="closed" animate="open" exit="closed" className="overflow-hidden">
              <div className="pt-4">
                <GraficoEvolucao serie={geral.serieEvolucao} subtitulo={`Média de todas as matérias. ${geral.subtitulo}`} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

function MiniCard({ evolucao, onSelect }: { evolucao: MiniEvolucao; onSelect: (id: string) => void }) {
  const cores = useCoresDesempenho()
  const { hoverLift } = useMotionPresets()
  const reduzir = useReduzirMovimento()
  const { materia, serie, tendencia, glauxAtual, professorAtual } = evolucao

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(materia.id)}
      {...hoverLift}
      aria-label={`${materia.nome}: Glaux ${glauxAtual === null ? 'sem dados' : fmtNota(glauxAtual)}, professor ${
        professorAtual === null ? 'sem nota' : fmtNota(professorAtual)
      }. Ver detalhes`}
      className={`${cardSolido} flex w-full flex-col p-4 text-left transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500`}
    >
      <span className="flex w-full items-center gap-2">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${MATERIA_CORES[materia.cor].strip}`} aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{materia.nome}</span>
        {tendencia !== null && tendencia !== 0 && (
          <span className={`shrink-0 text-xs font-semibold tabular-nums ${tendencia > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
            <span aria-hidden="true">{tendencia > 0 ? '▲' : '▼'}</span> {fmtNota(Math.abs(tendencia))}
          </span>
        )}
      </span>

      <span className="mt-3 block h-16 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={serie} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <YAxis hide domain={[0, 10]} />
            <ReferenceLine y={MEDIA_APROVACAO} stroke={cores.aprovacao} strokeOpacity={0.35} strokeDasharray="3 3" />
            <Line type="monotone" dataKey="glaux" stroke={cores.glaux.linha} strokeWidth={2} dot={false} isAnimationActive={!reduzir} animationDuration={800} />
            <Line
              type="monotone"
              dataKey="professor"
              connectNulls
              stroke={cores.professor.linha}
              strokeWidth={2}
              dot={{ r: 2.5, fill: cores.professor.linha, strokeWidth: 0 }}
              isAnimationActive={!reduzir}
              animationDuration={800}
            />
          </LineChart>
        </ResponsiveContainer>
      </span>

      <span className="mt-2 flex w-full gap-4 text-xs">
        <span>
          <span className="text-slate-600 dark:text-slate-400">{FONTE_INFO.glaux.label} </span>
          <span className="font-semibold tabular-nums" style={{ color: cores.glaux.texto }}>
            {glauxAtual === null ? '—' : fmtNota(glauxAtual)}
          </span>
        </span>
        <span>
          <span className="text-slate-600 dark:text-slate-400">{FONTE_INFO.professor.label} </span>
          <span className="font-semibold tabular-nums" style={{ color: cores.professor.texto }}>
            {professorAtual === null ? '—' : fmtNota(professorAtual)}
          </span>
        </span>
      </span>
    </motion.button>
  )
}
