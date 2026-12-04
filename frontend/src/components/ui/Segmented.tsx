import { useRef, type KeyboardEvent } from 'react'
import { motion } from 'motion/react'
import { useMotionPresets } from '../../lib/motion'

export interface SegmentedOption<T extends string> {
  id: T
  label: string
  /** Contador opcional ao lado do rótulo */
  count?: number
}

interface Props<T extends string> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (v: T) => void
  ariaLabel: string
  /** Identificador único do indicador deslizante (um por controle na tela). */
  layoutId: string
  /** Prefixo dos ids, para ligar cada aba ao seu painel (aria-controls). */
  idPrefix?: string
  className?: string
}

/** Segmented control de vidro com indicador que desliza entre as opções. */
export function Segmented<T extends string>({ options, value, onChange, ariaLabel, layoutId, idPrefix, className = '' }: Props<T>) {
  const { springTab } = useMotionPresets()
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  // Setas esquerda/direita, Home e End movem entre as abas (padrão WAI-ARIA).
  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const ultimo = options.length - 1
    const alvo =
      e.key === 'ArrowRight' ? (i === ultimo ? 0 : i + 1)
      : e.key === 'ArrowLeft' ? (i === 0 ? ultimo : i - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? ultimo
      : null
    if (alvo === null) return
    e.preventDefault()
    onChange(options[alvo].id)
    refs.current[alvo]?.focus()
  }

  return (
    <div role="tablist" aria-label={ariaLabel} className={`glass-subtle inline-flex max-w-full gap-0.5 overflow-x-auto p-1 ${className}`}>
      {options.map((o, i) => {
        const ativo = o.id === value
        return (
          <button
            key={o.id}
            ref={(el) => (refs.current[i] = el)}
            type="button"
            role="tab"
            id={idPrefix ? `${idPrefix}-tab-${o.id}` : undefined}
            aria-controls={idPrefix ? `${idPrefix}-panel` : undefined}
            aria-selected={ativo}
            tabIndex={ativo ? 0 : -1}
            onClick={() => onChange(o.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
              ativo ? 'text-accent-700 dark:text-accent-300' :'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {ativo && (
              <motion.span
                layoutId={layoutId}
                transition={springTab}
                className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-accent-500/30 dark:bg-slate-950/60 dark:ring-accent-400/40"
                aria-hidden="true"
              />
            )}
            <span className="relative">{o.label}</span>
            {o.count !== undefined && (
              <span
                className={`relative rounded-full px-1.5 text-xs font-semibold tabular-nums ${
                  ativo ? 'text-slate-600 dark:text-slate-200' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {o.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
