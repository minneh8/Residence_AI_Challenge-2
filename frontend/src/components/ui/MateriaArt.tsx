import { memo, useCallback, useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useSpring, type MotionValue } from 'motion/react'
import { temaDaMateria, type TemaMateria } from '../../utils/materias'
import { useReduzirMovimento } from '../../lib/motion'

/*
 * Ilustração decorativa por matéria: SVG de traço fino, na cor da matéria,
 * bem apagado e sumindo em direção ao texto (máscara em degradê).
 * Nunca recebe clique, nunca é lida por leitor de tela e fica sempre atrás do conteúdo.
 */

type Variante = 'hero' | 'card' | 'modal'

interface Props {
  materia: { nome: string; sigla?: string }
  /** Cor da matéria (hex). O traço usa `currentColor`. */
  cor: string
  variante: Variante
  /** Posição/tamanho (ex.: "absolute inset-y-0 right-0 w-1/2"). */
  className?: string
  /** Deslocamento de parallax em px (ver `useParallax`). */
  x?: MotionValue<number>
  y?: MotionValue<number>
}

/** Opacidade do conjunto: claro / escuro. */
const OPACIDADE: Record<Variante, string> = {
  hero: 'opacity-[0.08] dark:opacity-[0.12]',
  card: 'opacity-[0.06] dark:opacity-[0.09]',
  modal: 'opacity-[0.08] dark:opacity-[0.12]',
}

const MASCARA = 'linear-gradient(to left, black 40%, transparent)'

export const MateriaArt = memo(function MateriaArt({ materia, cor, variante, className = '', x, y }: Props) {
  const reduzir = useReduzirMovimento()
  const tema = temaDaMateria(materia)
  // A deriva lenta fica só nas ilustrações maiores; no modal ela é pequena demais para valer a camada.
  const deriva = !reduzir && variante !== 'modal'

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none ${OPACIDADE[variante]} ${className}`}
      style={{ color: cor, maskImage: MASCARA, WebkitMaskImage: MASCARA, x, y }}
    >
      <div className={`h-full w-full ${deriva ? 'materia-art-drift' : ''}`}>
        <svg
          viewBox="0 0 240 160"
          preserveAspectRatio="xMaxYMid meet"
          className="materia-art h-full w-full"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          focusable="false"
        >
          {DESENHOS[tema]}
        </svg>
      </div>
    </motion.div>
  )
})

/**
 * Parallax leve (máx. `max` px) seguindo o mouse sobre o elemento que recebe `handlers`.
 * Não re-renderiza: só atualiza MotionValues. Desligado com redução de movimento e no toque.
 */
export function useParallax(max = 6) {
  const reduzir = useReduzirMovimento()
  const x = useSpring(0, { stiffness: 90, damping: 20, mass: 0.6 })
  const y = useSpring(0, { stiffness: 90, damping: 20, mass: 0.6 })
  const caixa = useRef<DOMRect | null>(null)

  const onPointerEnter = useCallback((e: PointerEvent<HTMLElement>) => {
    caixa.current = e.currentTarget.getBoundingClientRect()
  }, [])

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (reduzir || e.pointerType !== 'mouse') return
      const r = caixa.current ?? (caixa.current = e.currentTarget.getBoundingClientRect())
      x.set(((e.clientX - r.left) / r.width - 0.5) * 2 * max)
      y.set(((e.clientY - r.top) / r.height - 0.5) * 2 * max)
    },
    [reduzir, max, x, y],
  )

  const onPointerLeave = useCallback(() => {
    caixa.current = null
    x.set(0)
    y.set(0)
  }, [x, y])

  return { x, y, handlers: { onPointerEnter, onPointerMove, onPointerLeave } }
}

// ---------------------------------------------------------------------------
// Desenhos (viewBox 240 × 160). Tudo calculado uma vez, no carregamento.
// ---------------------------------------------------------------------------

type Ponto = [number, number]

/** Linha entre dois nós circulares, sem atravessar os círculos (r = raio). */
function aresta([x1, y1]: Ponto, [x2, y2]: Ponto, r: number, key: string | number) {
  const d = Math.hypot(x2 - x1, y2 - y1)
  const ux = (x2 - x1) / d
  const uy = (y2 - y1) / d
  return <line key={key} x1={x1 + ux * r} y1={y1 + uy * r} x2={x2 - ux * r} y2={y2 - uy * r} />
}

function grafo(nos: Ponto[], ligacoes: [number, number][], r: number): ReactNode {
  return (
    <>
      {ligacoes.map(([a, b], i) => aresta(nos[a], nos[b], r, i))}
      {nos.map(([cx, cy], i) => (
        <circle key={`n${i}`} cx={cx} cy={cy} r={r} />
      ))}
    </>
  )
}

/** Arco de círculo entre dois ângulos (graus, sentido horário no SVG). */
function arco(cx: number, cy: number, r: number, de: number, ate: number) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)].map((v) => v.toFixed(1))
  const [x1, y1] = p(de)
  const [x2, y2] = p(ate)
  return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`
}

const serif = { fontFamily: 'ui-serif, Georgia, "Times New Roman", serif' }
const mono = { fontFamily: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace' }

function desenhoCalculo() {
  return (
    <>
      <text x={150} y={112} fontSize={84} style={serif}>∫</text>
      <text x={182} y={104} fontSize={22} fontStyle="italic" style={serif}>dx</text>
      <text x={52} y={62} fontSize={42} style={serif}>Σ</text>
      <path d="M10 132 C25 112 40 112 55 132 S85 152 100 132 S130 112 145 132 S175 152 190 132 S220 112 232 128" />
      <path d="M206 16 h-6 v40 h6 M226 16 h6 v40 h-6" />
      {[[210, 26], [222, 26], [210, 46], [222, 46]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.8} />
      ))}
    </>
  )
}

function desenhoAlgoritmos() {
  const arvore: Ponto[] = [[165, 24], [135, 62], [197, 62], [118, 102], [152, 102], [214, 102]]
  const mini: Ponto[] = [[36, 34], [76, 22], [70, 68], [28, 88]]
  return (
    <>
      {grafo(arvore, [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]], 7)}
      {grafo(mini, [[0, 1], [1, 2], [0, 2], [2, 3], [0, 3]], 4.5)}
      <text x={24} y={142} fontSize={22} style={mono}>O(n)</text>
    </>
  )
}

function desenhoBanco() {
  const [cx, topo, base, rx, ry] = [172, 32, 118, 38, 11]
  const frente = (y: number) => `M${cx - rx} ${y} A${rx} ${ry} 0 0 0 ${cx + rx} ${y}`
  return (
    <>
      <ellipse cx={cx} cy={topo} rx={rx} ry={ry} />
      <path d={`M${cx - rx} ${topo} V${base} M${cx + rx} ${topo} V${base}`} />
      <path d={`${frente(base)} ${frente(61)} ${frente(90)}`} />
      <rect x={20} y={28} width={90} height={60} rx={3} />
      <path d="M50 28 V88 M80 28 V88 M20 48 H110 M20 68 H110" />
      <text x={20} y={132} fontSize={20} letterSpacing={2} style={mono}>SELECT</text>
    </>
  )
}

function desenhoSoftware() {
  const commits: Ponto[] = [[130, 42], [158, 42], [200, 42], [228, 42], [190, 72]]
  return (
    <>
      <text x={18} y={80} fontSize={60} style={mono}>{'{ }'}</text>
      <text x={116} y={142} fontSize={30} style={mono}>{'</>'}</text>
      <path d="M134 42 H154 M162 42 H196 M204 42 H224" />
      <path d="M161.5 44.5 C170 50 170 72 186 72 M194 72 C212 72 214 50 224.5 44.5" />
      {commits.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4} />
      ))}
    </>
  )
}

function desenhoRedes() {
  const nos: Ponto[] = [[35, 45], [85, 28], [135, 55], [100, 95], [50, 110], [178, 30], [165, 98]]
  return (
    <>
      {grafo(nos, [[0, 1], [1, 2], [0, 4], [4, 3], [3, 2], [2, 5], [2, 6], [3, 6], [1, 5]], 5)}
      <path d={[10, 20, 30].map((r) => arco(214, 142, r, -165, -105)).join(' ')} />
      <circle cx={214} cy={142} r={2} />
    </>
  )
}

const BASE_ESTAT = 136
const gauss = (x: number) => Math.exp(-0.5 * ((x - 120) / 32) ** 2)
const CURVA_NORMAL = Array.from({ length: 41 }, (_, i) => {
  const x = 20 + i * 5
  return `${x},${(BASE_ESTAT - 92 * gauss(x)).toFixed(1)}`
}).join(' ')

function desenhoEstatistica() {
  return (
    <>
      <polyline points={CURVA_NORMAL} />
      {[60, 80, 100, 120, 140, 160, 180].map((c) => {
        const h = 68 * gauss(c)
        return <rect key={c} x={c - 7} y={BASE_ESTAT - h} width={14} height={h} rx={1.5} />
      })}
      <path d={`M14 ${BASE_ESTAT} H226`} />
      <text x={188} y={40} fontSize={24} fontStyle="italic" style={serif}>μ σ</text>
    </>
  )
}

function desenhoIA() {
  const camadas: Ponto[][] = [
    [[55, 45], [55, 80], [55, 115]],
    [[120, 30], [120, 65], [120, 100], [120, 135]],
    [[185, 62], [185, 98]],
  ]
  const nos = camadas.flat()
  const ligacoes: [number, number][] = []
  let inicio = 0
  for (let c = 0; c < camadas.length - 1; c++) {
    const prox = inicio + camadas[c].length
    camadas[c].forEach((_, a) => camadas[c + 1].forEach((_, b) => ligacoes.push([inicio + a, prox + b])))
    inicio = prox
  }
  return grafo(nos, ligacoes, 6)
}

function desenhoPadrao() {
  const pontos: Ponto[] = []
  for (let x = 10; x <= 230; x += 20) for (let y = 10; y <= 150; y += 20) pontos.push([x, y])
  return (
    <>
      {pontos.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={1.4} />
      ))}
    </>
  )
}

const DESENHOS: Record<TemaMateria, ReactNode> = {
  calculo: desenhoCalculo(),
  algoritmos: desenhoAlgoritmos(),
  banco: desenhoBanco(),
  software: desenhoSoftware(),
  redes: desenhoRedes(),
  estatistica: desenhoEstatistica(),
  ia: desenhoIA(),
  padrao: desenhoPadrao(),
}
