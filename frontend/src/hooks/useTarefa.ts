import { useCallback, useEffect, useRef, useState } from 'react'
import { ehCancelamento } from '../services/http'

export type EstadoTarefa<T> =
  | { fase: 'parada' }
  | { fase: 'rodando'; etapa: string | null; inicio: number }
  | { fase: 'ok'; resultado: T }
  | { fase: 'erro'; erro: unknown }

/**
 * Tarefa lenta (chamada de LLM) que não trava a interface: estado, etapa atual,
 * cancelar (AbortController) e descarte do resultado se a tela fechar antes.
 */
export function useTarefa<T>() {
  const [estado, setEstado] = useState<EstadoTarefa<T>>({ fase: 'parada' })
  const controle = useRef<AbortController | null>(null)

  useEffect(() => () => controle.current?.abort(), [])

  const iniciar = useCallback(
    async (fn: (opcoes: { signal: AbortSignal; onEtapa: (e: string) => void }) => Promise<T>): Promise<T | undefined> => {
      controle.current?.abort()
      const c = new AbortController()
      controle.current = c
      setEstado({ fase: 'rodando', etapa: null, inicio: Date.now() })
      try {
        const resultado = await fn({
          signal: c.signal,
          onEtapa: (etapa) => !c.signal.aborted && setEstado((s) => (s.fase === 'rodando' ? { ...s, etapa } : s)),
        })
        if (c.signal.aborted) return undefined
        setEstado({ fase: 'ok', resultado })
        return resultado
      } catch (erro) {
        if (c.signal.aborted || ehCancelamento(erro)) {
          setEstado({ fase: 'parada' })
          return undefined
        }
        setEstado({ fase: 'erro', erro })
        return undefined
      } finally {
        if (controle.current === c) controle.current = null
      }
    },
    [],
  )

  const cancelar = useCallback(() => {
    controle.current?.abort()
    controle.current = null
    setEstado({ fase: 'parada' })
  }, [])

  const limpar = useCallback(() => setEstado({ fase: 'parada' }), [])

  return { estado, iniciar, cancelar, limpar, rodando: estado.fase === 'rodando' }
}
