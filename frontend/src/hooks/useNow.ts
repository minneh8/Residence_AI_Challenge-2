import { useEffect, useState } from 'react'

/** Hora atual, atualizada a cada minuto (para a linha vermelha do calendário). */
export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  return now
}
