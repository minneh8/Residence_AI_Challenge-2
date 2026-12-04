import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Sparkles, X } from 'lucide-react'
import { useMotionPresets } from '../../lib/motion'
import { botaoSecundario } from './estilos'

/**
 * Feedback de uma chamada de LLM: mensagem, etapa atual, tempo decorrido e cancelar.
 * A barra usa o mesmo brilho dos skeletons: mostra atividade sem prometer porcentagem.
 */
export function ProgressoAgente({
  mensagem,
  etapa,
  inicio,
  onCancelar,
}: {
  mensagem: string
  etapa: string | null
  inicio: number
  onCancelar: () => void
}) {
  const { fadeIn } = useMotionPresets()
  const [agora, setAgora] = useState(() => Date.now())

  useEffect(() => {
    const t = window.setInterval(() => setAgora(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  const segundos = Math.max(0, Math.round((agora - inicio) / 1000))

  return (
    <motion.div variants={fadeIn} initial="initial" animate="animate" role="status" aria-live="polite" className="flex flex-col items-center gap-4 py-6 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent-700 dark:text-accent-300">
        <Sparkles className="h-6 w-6" aria-hidden="true" />
      </span>
      <div>
        <p className="text-base font-semibold text-slate-900 dark:text-white">{mensagem}</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {etapa ?? 'Começando'}… <span className="tabular-nums">{segundos}s</span>
        </p>
      </div>
      <div className="skeleton h-1.5 w-full max-w-xs rounded-full" aria-hidden="true" />
      <p className="max-w-xs text-xs text-slate-500 dark:text-slate-400">Costuma levar de 10 segundos a 1 minuto.</p>
      <button type="button" onClick={onCancelar} className={botaoSecundario}>
        <X className="h-4 w-4" aria-hidden="true" /> Cancelar
      </button>
    </motion.div>
  )
}
