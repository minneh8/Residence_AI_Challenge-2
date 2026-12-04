import { useId } from 'react'
import { motion } from 'motion/react'
import { useMotionPresets } from '../../lib/motion'

interface Props {
  rotulo: string
  descricao?: string
  ligado: boolean
  onChange: (v: boolean) => void
}

/** Interruptor (role="switch") com rótulo e descrição. A linha inteira é clicável. */
export function Toggle({ rotulo, descricao, ligado, onChange }: Props) {
  const { springTab } = useMotionPresets()
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4 py-4">
      <div className="min-w-0">
        <label htmlFor={id} className="cursor-pointer text-sm font-medium text-slate-900 dark:text-slate-100">
          {rotulo}
        </label>
        {descricao && (
          <p id={`${id}-desc`} className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            {descricao}
          </p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={ligado}
        aria-describedby={descricao ? `${id}-desc` : undefined}
        onClick={() => onChange(!ligado)}
        className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900 ${
          ligado ? 'justify-end bg-accent' : 'justify-start bg-slate-300 dark:bg-slate-600'
        }`}
      >
        <motion.span layout transition={springTab} className="h-6 w-6 rounded-full bg-white shadow-sm" aria-hidden="true" />
      </button>
    </div>
  )
}
