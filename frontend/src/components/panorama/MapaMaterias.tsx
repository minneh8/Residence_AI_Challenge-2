import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { CartesianGrid, ReferenceLine, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { useCoresDesempenho } from '../../lib/fontes'
import { useMotionPresets } from '../../lib/motion'
import { fmtNota, MEDIA_APROVACAO } from '../../utils/desempenho'
import { QUADRANTE_INFO, type PontoMapa } from '../../utils/panorama'
import { GlassPanel } from '../ui/GlassPanel'

interface Props {
  pontos: PontoMapa[]
  onSelect: (materiaId: string) => void
}

/** Raio das bolhas: menor em telas estreitas, para não se sobreporem. */
const RAIOS = { largo: [16, 30], estreito: [10, 18] } as const

function useTelaLarga() {
  const consulta = '(min-width: 640px)'
  const [larga, setLarga] = useState(() => window.matchMedia?.(consulta).matches ?? true)
  useEffect(() => {
    const mq = window.matchMedia?.(consulta)
    if (!mq) return
    const onChange = (e: MediaQueryListEvent) => setLarga(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return larga
}

/** Onde estou bem ou mal: Glaux (x) × professor (y), bolha do tamanho das horas de estudo. */
export function MapaMaterias({ pontos, onSelect }: Props) {
  const cores = useCoresDesempenho()
  const maxHoras = Math.max(1, ...pontos.map((p) => p.horas))
  const [rMin, rMax] = RAIOS[useTelaLarga() ? 'largo' : 'estreito']
  const raio = (h: number) => rMin + (rMax - rMin) * Math.sqrt(h / maxHoras)

  return (
    <GlassPanel as="section" aria-labelledby="mapa-titulo" className="flex h-full flex-col p-5 sm:p-6">
      <h2 id="mapa-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
        Mapa das matérias
      </h2>
      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
        Acertos no Glaux × nota do professor. O tamanho é o tempo de estudo. Clique numa matéria para ver os detalhes.
      </p>

      <div className="relative mt-4 h-[320px] lg:h-auto lg:min-h-[320px] lg:flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 12, bottom: 8, left: 0 }} accessibilityLayer title="Mapa das matérias: acertos no Glaux por nota do professor">
            <CartesianGrid stroke={cores.grade} />
            <XAxis
              type="number"
              dataKey="x"
              domain={[0, 10]}
              ticks={[0, 2, 4, 6, 8, 10]}
              tick={{ fill: cores.eixo, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              name="Glaux"
              label={{ value: 'Glaux', position: 'insideBottomRight', offset: -4, fill: cores.glaux.texto, fontSize: 11, fontWeight: 600 }}
            />
            <YAxis
              type="number"
              dataKey="y"
              domain={[0, 10]}
              ticks={[0, 2, 4, 6, 8, 10]}
              tick={{ fill: cores.eixo, fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              name="Professor"
              label={{ value: 'Professor', angle: -90, position: 'insideLeft', offset: 18, fill: cores.professor.texto, fontSize: 11, fontWeight: 600 }}
            />
            <ReferenceLine x={MEDIA_APROVACAO} stroke={cores.aprovacao} strokeDasharray="6 4" />
            <ReferenceLine y={MEDIA_APROVACAO} stroke={cores.aprovacao} strokeDasharray="6 4" />
            <Tooltip cursor={false} content={(p) => <TooltipMapa ponto={(p.payload?.[0]?.payload as PontoMapa | undefined) ?? null} active={p.active} />} />
            <Scatter
              data={pontos}
              isAnimationActive={false}
              shape={(props: unknown) => {
                const { cx, cy, payload, index } = props as { cx: number; cy: number; payload: PontoMapa; index: number }
                return <Bolha cx={cx} cy={cy} ponto={payload} r={raio(payload.horas)} index={index} onSelect={onSelect} />
              }}
            />
          </ScatterChart>
        </ResponsiveContainer>
        {/* Rótulos discretos dos quadrantes (área do gráfico: margens abaixo) */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden pb-9 pl-12 sm:block pr-3 pt-2 text-[11px] font-medium text-slate-500 dark:text-slate-400" aria-hidden="true">
          <div className="relative h-full w-full">
            <span className="absolute right-1 top-0 rounded bg-white/75 px-1 dark:bg-slate-900/75">↗ {QUADRANTE_INFO.dominando}</span>
            <span className="absolute bottom-0 right-1 max-w-[45%] rounded bg-white/75 px-1 text-right dark:bg-slate-900/75">↘ {QUADRANTE_INFO['treinar-dificeis']}</span>
            <span className="absolute left-1 top-0 max-w-[45%] rounded bg-white/75 px-1 dark:bg-slate-900/75">↖ {QUADRANTE_INFO['praticar-glaux']}</span>
            <span className="absolute bottom-0 left-1 rounded bg-white/75 px-1 dark:bg-slate-900/75">↙ {QUADRANTE_INFO.prioridade}</span>
          </div>
        </div>

      </div>
    </GlassPanel>
  )
}

function Bolha({ cx, cy, r, ponto, index, onSelect }: { cx: number; cy: number; r: number; ponto: PontoMapa; index: number; onSelect: (id: string) => void }) {
  const { surgir } = useMotionPresets()
  const cor = MATERIA_CORES[ponto.materia.cor].solidHex
  const anim = surgir(index)
  const abrir = () => onSelect(ponto.materia.id)
  return (
    <motion.g
      initial={anim.initial}
      animate={anim.animate}
      transition={anim.transition}
      style={{ transformOrigin: `${cx}px ${cy}px`, cursor: 'pointer' }}
      role="button"
      tabIndex={0}
      aria-label={`${ponto.materia.nome}: Glaux ${fmtNota(ponto.x)}, professor ${fmtNota(ponto.y)}, ${fmtNota(ponto.horas)} horas. Ver detalhes`}
      onClick={abrir}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          abrir()
        }
      }}
      className="focus:outline-none [&:focus-visible>circle:first-child]:stroke-[rgb(var(--accent-ring))] [&:focus-visible>circle:first-child]:[stroke-width:3]"
    >
      <circle cx={cx} cy={cy} r={r + 3} fill="transparent" stroke="transparent" />
      <circle cx={cx} cy={cy} r={r} fill={cor} fillOpacity={0.92} stroke="white" strokeOpacity={0.7} strokeWidth={1.5} />
      <text x={cx} y={cy} dy="0.35em" textAnchor="middle" fill="white" fontSize={r > 20 ? 12 : r > 13 ? 10 : 8} fontWeight={700} style={{ pointerEvents: 'none' }}>
        {ponto.materia.sigla}
      </text>
    </motion.g>
  )
}

function TooltipMapa({ ponto, active }: { ponto: PontoMapa | null; active?: boolean }) {
  const cores = useCoresDesempenho()
  if (!active || !ponto) return null
  return (
    <div className="glass min-w-[12rem] rounded-2xl bg-white/90 px-3.5 py-2.5 text-sm dark:bg-slate-900/90">
      <p className="font-semibold text-slate-900 dark:text-white">{ponto.materia.nome}</p>
      <p className="mt-1 font-semibold" style={{ color: cores.glaux.texto }}>
        {ponto.glauxPct}% de acertos <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Glaux</span>
      </p>
      <p className="font-semibold" style={{ color: cores.professor.texto }}>
        Média {fmtNota(ponto.y)} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Professor</span>
      </p>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        {fmtNota(ponto.horas)} h de estudo · {QUADRANTE_INFO[ponto.quadrante]}
      </p>
    </div>
  )
}
