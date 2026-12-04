import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'
import { useMotionPresets } from '../lib/motion'

/**
 * Faz um número "subir" até `alvo` (preset `contagem`, 600 ms).
 * Quando o alvo muda (ex.: filtro), anima a partir do valor anterior.
 * Com "reduzir movimento", mostra o valor final direto.
 */
export function useContagem(alvo: number) {
  const { contagem } = useMotionPresets()
  const [valor, setValor] = useState(0)
  const atual = useRef(0)

  useEffect(() => {
    const controle = animate(atual.current, alvo, {
      ...contagem,
      onUpdate: (v) => {
        atual.current = v
        setValor(v)
      },
    })
    return () => controle.stop()
  }, [alvo, contagem])

  return valor
}
