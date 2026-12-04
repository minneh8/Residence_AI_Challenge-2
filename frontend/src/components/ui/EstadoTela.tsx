import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { CloudOff, RotateCcw, type LucideIcon } from 'lucide-react'
import { textoDoErro } from '../../services/http'
import { useMotionPresets } from '../../lib/motion'
import { botaoSecundario, cardSolido, textoVazio } from './estilos'

/** Erro ao carregar: mensagem da API e "Tentar de novo". */
export function ErroCarregar({ erro, onTentar, className = '' }: { erro: unknown; onTentar: () => void; className?: string }) {
  const { fadeIn } = useMotionPresets()
  const { titulo, detalhe } = textoDoErro(erro)
  return (
    <motion.div
      variants={fadeIn}
      initial="initial"
      animate="animate"
      role="alert"
      className={`${cardSolido} flex flex-col items-center gap-3 px-6 py-12 text-center ${className}`}
    >
      <span className="grid h-14 w-14 place-items-center rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300">
        <CloudOff className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{titulo}</h2>
      {detalhe && <p className={`max-w-md ${textoVazio}`}>{detalhe}</p>}
      <button type="button" onClick={onTentar} className={`${botaoSecundario} mt-1`}>
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Tentar de novo
      </button>
    </motion.div>
  )
}

/** Estado vazio: ícone, título, explicação e uma ação opcional. */
export function Vazio({
  icone: Icone,
  titulo,
  texto,
  acao,
  className = '',
}: {
  icone: LucideIcon
  titulo: string
  texto?: ReactNode
  acao?: ReactNode
  className?: string
}) {
  return (
    <div className={`${cardSolido} flex flex-col items-center gap-3 px-6 py-12 text-center ${className}`}>
      <span className="grid h-14 w-14 place-items-center rounded-full bg-slate-900/[0.05] text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
        <Icone className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{titulo}</h2>
      {texto && <p className={`max-w-md ${textoVazio}`}>{texto}</p>}
      {acao && <div className="mt-1">{acao}</div>}
    </div>
  )
}
