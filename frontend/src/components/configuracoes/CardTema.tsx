import { motion } from 'motion/react'
import { Check } from 'lucide-react'
import { useMotionPresets } from '../../lib/motion'
import type { Tema } from '../../lib/temas'

/** Altura de cada faixa: a primeira (cor principal) é a mais alta. */
const ALTURAS = ['h-14', 'h-6', 'h-6', 'h-6']

interface Props {
  tema: Tema
  ativo: boolean
  onSelect: () => void
}

/** Card de tema: faixas horizontais empilhadas com a paleta, nome embaixo e check no ativo. */
export function CardTema({ tema, ativo, onSelect }: Props) {
  const { hoverLift } = useMotionPresets()
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={ativo}
      onClick={onSelect}
      {...hoverLift}
      className={`group flex w-full flex-col overflow-hidden rounded-2xl bg-white/80 text-left shadow-sm ring-1 transition-shadow duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-slate-900/70 dark:focus-visible:ring-offset-slate-900 ${
        ativo ? 'ring-2 ring-accent-500' : 'ring-slate-900/10 hover:shadow-md dark:ring-white/10'
      }`}
    >
      <span className="flex flex-col" aria-hidden="true">
        {tema.cores.map((cor, i) => (
          <span key={cor} className={`${ALTURAS[i]} w-full`} style={{ backgroundColor: cor }} />
        ))}
      </span>
      <span className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{tema.nome}</span>
        {ativo && (
          <span className="grid h-5 w-5 place-items-center rounded-full bg-accent text-accent-contrast">
            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          </span>
        )}
      </span>
    </motion.button>
  )
}
