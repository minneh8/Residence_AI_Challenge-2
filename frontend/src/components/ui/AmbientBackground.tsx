import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { useReduzirMovimento } from '../../lib/motion'

/** As 3 primeiras cores do tema atual (styles/temas.css). */
const CORES_PADRAO = ['var(--ambient-1)', 'var(--ambient-2)', 'var(--ambient-3)']

/** Posição, tamanho e ciclo (s) de cada mancha. O deslocamento é de poucos %. */
const MANCHAS = [
  { className: '-left-[12%] -top-[18%] h-[55vmax] w-[55vmax]', x: ['0%', '5%', '0%'], y: ['0%', '4%', '0%'], dur: 26 },
  { className: '-bottom-[22%] -right-[14%] h-[60vmax] w-[60vmax]', x: ['0%', '-4%', '0%'], y: ['0%', '-5%', '0%'], dur: 30 },
  { className: 'right-[18%] top-[28%] h-[34vmax] w-[34vmax]', x: ['0%', '-6%', '0%'], y: ['0%', '3%', '0%'], dur: 22 },
]

/**
 * Manchas grandes e desfocadas, fixas atrás do conteúdo. É o que dá algo
 * para o vidro "refratar". Sem `color`, usa as cores do tema; com `color`,
 * a cor da matéria. Ficam paradas com "reduzir movimento".
 * A cor muda por transição CSS (aceita as variáveis do tema).
 */
export function AmbientBackground({ color }: { color?: string }) {
  const reduce = useReduzirMovimento()
  const cores = color ? [color, color, color] : CORES_PADRAO

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {MANCHAS.map((m, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-full opacity-[0.18] blur-[100px] transition-[background-color] duration-[400ms] will-change-transform dark:opacity-[0.12] ${m.className}`}
          style={{ backgroundColor: cores[i] }}
          initial={false}
          animate={reduce ? { x: '0%', y: '0%' } : { x: m.x, y: m.y }}
          transition={{
            x: { duration: m.dur, repeat: Infinity, ease: 'easeInOut' },
            y: { duration: m.dur, repeat: Infinity, ease: 'easeInOut' },
          }}
        />
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Cor do fundo ambiente por tela
// ---------------------------------------------------------------------------

const AmbientContext = createContext<(color: string | undefined) => void>(() => {})

/** Guarda a cor pedida pela tela atual e desenha o fundo ambiente com ela. */
export function AmbientProvider({ children }: { children: ReactNode }) {
  const [color, setColor] = useState<string>()
  return (
    <AmbientContext.Provider value={setColor}>
      <AmbientBackground color={color} />
      {children}
    </AmbientContext.Provider>
  )
}

/** Pinta o fundo ambiente com `color` enquanto a tela estiver aberta. */
export function useAmbientColor(color: string | undefined) {
  const setColor = useContext(AmbientContext)
  useEffect(() => {
    setColor(color)
    return () => setColor(undefined)
  }, [color, setColor])
}
