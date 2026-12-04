import { useCallback, useState } from 'react'

const CHAVE = 'glaux-avisos-lidos'
/** Guarda no máximo esta quantidade de ids (os mais recentes). */
const LIMITE = 200

/** Avisos que o aluno já abriu/expandiu. Fica salvo entre visitas. */
export function useAvisosLidos() {
  const [lidos, setLidos] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(CHAVE) ?? '[]') as string[])
    } catch {
      return new Set()
    }
  })

  const marcarLido = useCallback((id: string) => {
    setLidos((prev) => {
      if (prev.has(id)) return prev
      const next = new Set(prev).add(id)
      try {
        localStorage.setItem(CHAVE, JSON.stringify([...next].slice(-LIMITE)))
      } catch {
        // segue só na memória
      }
      return next
    })
  }, [])

  return { lidos, marcarLido }
}
