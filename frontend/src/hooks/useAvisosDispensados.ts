import { useCallback, useState } from 'react'
import { format } from 'date-fns'

const PREFIXO = 'glaux-avisos-dispensados-'

/** Avisos dispensados ficam salvos só no dia em que foram dispensados. */
export function useAvisosDispensados() {
  const chave = PREFIXO + format(new Date(), 'yyyy-MM-dd')

  const [ids, setIds] = useState<Set<string>>(() => {
    try {
      // Limpa os registros de dias anteriores.
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i)
        if (k?.startsWith(PREFIXO) && k !== chave) localStorage.removeItem(k)
      }
      return new Set(JSON.parse(localStorage.getItem(chave) ?? '[]') as string[])
    } catch {
      return new Set()
    }
  })

  const dispensar = useCallback(
    (id: string) => {
      setIds((prev) => {
        const next = new Set(prev).add(id)
        try {
          localStorage.setItem(chave, JSON.stringify([...next]))
        } catch {
          // segue só na memória
        }
        return next
      })
    },
    [chave],
  )

  return { dispensados: ids, dispensar }
}
