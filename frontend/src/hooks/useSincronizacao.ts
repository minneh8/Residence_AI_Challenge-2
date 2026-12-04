import { useCallback, useEffect, useRef, useState } from 'react'
import { sincronizarCanvas, sincronizarMateria, type ProgressoSync } from '../services/api'

export type EstadoGeral =
  | { fase: 'normal' }
  | { fase: 'sincronizando'; progresso: ProgressoSync | null }
  | { fase: 'sucesso'; novos: number }
  | { fase: 'erro'; mensagem: string }

export type EstadoLinha = { fase: 'sincronizando' } | { fase: 'sucesso' } | { fase: 'erro'; mensagem: string }

const TEMPO_SUCESSO_GERAL = 4000
const TEMPO_SUCESSO_LINHA = 3000

/**
 * Controla a sincronização geral do Canvas e a de cada matéria.
 * Enquanto a geral roda, as individuais ficam bloqueadas, e vice-versa.
 * `aoTerminar` recarrega os dados da tela depois de cada sincronização.
 */
export function useSincronizacao(aoTerminar: () => void) {
  const [geral, setGeral] = useState<EstadoGeral>({ fase: 'normal' })
  const [linhas, setLinhas] = useState<Record<string, EstadoLinha>>({})
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  const depois = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))

  const geralRodando = geral.fase === 'sincronizando'
  const algumaLinhaRodando = Object.values(linhas).some((l) => l.fase === 'sincronizando')

  const sincronizarTudo = useCallback(async () => {
    setGeral({ fase: 'sincronizando', progresso: null })
    try {
      const { novos } = await sincronizarCanvas((progresso) => setGeral({ fase: 'sincronizando', progresso }))
      setGeral({ fase: 'sucesso', novos })
      depois(TEMPO_SUCESSO_GERAL, () => setGeral((g) => (g.fase === 'sucesso' ? { fase: 'normal' } : g)))
    } catch (e) {
      setGeral({ fase: 'erro', mensagem: e instanceof Error ? e.message : 'Erro desconhecido.' })
    } finally {
      aoTerminar()
    }
  }, [aoTerminar])

  const sincronizarUma = useCallback(
    async (id: string) => {
      setLinhas((l) => ({ ...l, [id]: { fase: 'sincronizando' } }))
      try {
        await sincronizarMateria(id)
        setLinhas((l) => ({ ...l, [id]: { fase: 'sucesso' } }))
        depois(TEMPO_SUCESSO_LINHA, () =>
          setLinhas((l) => {
            if (l[id]?.fase !== 'sucesso') return l
            const { [id]: _feito, ...resto } = l
            return resto
          }),
        )
      } catch (e) {
        const mensagem = e instanceof Error ? e.message : 'Erro desconhecido.'
        setLinhas((l) => ({ ...l, [id]: { fase: 'erro', mensagem } }))
      } finally {
        aoTerminar()
      }
    },
    [aoTerminar],
  )

  return { geral, linhas, geralRodando, algumaLinhaRodando, sincronizarTudo, sincronizarUma }
}
