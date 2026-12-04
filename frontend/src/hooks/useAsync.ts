import { useCallback, useEffect, useState, type DependencyList } from 'react'

interface Estado<T> {
  data: T | undefined
  loading: boolean
  /** Último erro (null quando a chamada deu certo). */
  error: unknown
}

/**
 * Carrega dados de uma função async (as chamadas de `services/api`).
 * `initial` (opcional) mostra dados já conhecidos enquanto a chamada atualiza.
 * `recarregar()` repete a chamada (botão "Tentar de novo").
 */
export function useAsync<T>(fn: () => Promise<T>, deps: DependencyList, initial?: T) {
  const [state, setState] = useState<Estado<T>>({ data: initial, loading: true, error: null })
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let alive = true
    setState((s) => ({ data: s.data, loading: true, error: null }))
    fn().then(
      (data) => alive && setState({ data, loading: false, error: null }),
      (error: unknown) => alive && setState((s) => ({ data: s.data, loading: false, error })),
    )
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tentativa])

  const recarregar = useCallback(() => setTentativa((t) => t + 1), [])

  return { ...state, recarregar }
}
