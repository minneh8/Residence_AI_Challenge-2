import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Info, X } from 'lucide-react'
import { useMotionPresets } from '../lib/motion'

const ToastContext = createContext<(msg: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toastAtual, setToastAtual] = useState<{ id: number; msg: string } | null>(null)
  const timer = useRef<number>()
  const { toast } = useMotionPresets()

  const show = useCallback((msg: string) => {
    setToastAtual({ id: Date.now(), msg })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToastAtual(null), 3500)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
        <AnimatePresence mode="wait">
          {toastAtual && (
            <motion.div
              key={toastAtual.id}
              variants={toast}
              initial="initial"
              animate="animate"
              exit="exit"
              className="glass pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-slate-100"
            >
              <Info className="h-4 w-4 shrink-0 text-accent-700 dark:text-accent-300" aria-hidden="true" />
              <span>{toastAtual.msg}</span>
              <button
                type="button"
                onClick={() => setToastAtual(null)}
                aria-label="Fechar aviso"
                className="-mr-1 grid h-7 w-7 place-items-center rounded-lg text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
