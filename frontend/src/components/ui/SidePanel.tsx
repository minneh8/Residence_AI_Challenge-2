import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useMotionPresets } from '../../lib/motion'

interface Props {
  open: boolean
  onClose: () => void
  /** Rótulo acessível do painel */
  label: string
  /** Conteúdo fixo no topo (título, selos) */
  header: ReactNode
  children: ReactNode
}

/**
 * Painel de vidro que desliza da direita, flutuando a 12 px das bordas.
 * Mesmo padrão do painel de evento do calendário: fundo escurecido, Esc fecha
 * e o foco volta para quem abriu.
 */
export function SidePanel({ open, onClose, label, header, children }: Props) {
  const { sidePanel, fadeIn } = useMotionPresets()
  const fecharRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const anterior = document.activeElement as HTMLElement | null
    fecharRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      anterior?.focus()
    }
  }, [open, onClose])

  // Portal no <body>: ancestrais com transform/opacidade (transições de página e de aba)
  // não podem virar referência do `fixed` nem cortar o blur do vidro.
  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            variants={fadeIn}
            initial="initial"
            animate="animate"
            exit="exit"
            // Achata o fundo antes do blur: o texto do painel fica legível sobre qualquer tela.
            className="fixed inset-0 z-40 bg-slate-100/50 dark:bg-slate-950/60"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            key="panel"
            role="dialog"
            aria-modal="true"
            aria-label={label}
            variants={sidePanel}
            initial="closed"
            animate="open"
            exit="closed"
            className="glass fixed bottom-3 right-3 top-3 z-50 flex w-[440px] max-w-[calc(100%-1.5rem)] flex-col overflow-hidden"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-900/[0.06] p-6 dark:border-white/[0.08]">
              <div className="min-w-0">{header}</div>
              <button
                ref={fecharRef}
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                title="Fechar"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body,
  )
}
