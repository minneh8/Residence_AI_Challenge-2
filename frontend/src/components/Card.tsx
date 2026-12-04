import { forwardRef, type ReactNode } from 'react'

interface Props {
  title?: ReactNode
  action?: ReactNode
  className?: string
  children: ReactNode
}

/** Card sólido da coluna lateral do calendário (compacto: cabe inteiro na altura da tela). */
export const Card = forwardRef<HTMLElement, Props>(function Card({ title, action, className = '', children }, ref) {
  return (
    <section
      ref={ref}
      className={`rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 transition-colors duration-200 dark:bg-slate-800 dark:ring-slate-700 ${className}`}
    >
      {title && (
        <div className="mb-1.5 flex min-h-7 items-center justify-between gap-2">
          <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
})
