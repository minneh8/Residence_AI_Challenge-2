import type { ReactNode } from 'react'
import { Bot } from 'lucide-react'

const corpo = 'bg-white/80 dark:bg-slate-900/70'

/** Balão de mensagem de um agente: ícone do robô + balão sólido com rabinho (mesmo estilo dos avisos). */
export function BalaoAgente({ children, agente = 'Glaux' }: { children: ReactNode; agente?: string }) {
  return (
    <div className="flex items-start gap-3">
      <span
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-100 text-accent-700 ring-1 ring-inset ring-accent-600/25 dark:bg-accent-500/20 dark:text-accent-300 dark:ring-accent-400/30"
        title={agente}
      >
        <Bot className="h-[18px] w-[18px]" aria-hidden="true" />
        <span className="sr-only">{agente}:</span>
      </span>
      <div className={`relative min-w-0 flex-1 rounded-2xl px-4 py-3 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10 ${corpo}`}>
        <span className={`absolute right-full top-3.5 h-3 w-2 ${corpo}`} style={{ clipPath: 'polygon(100% 0, 0 50%, 100% 100%)' }} aria-hidden="true" />
        <div className="text-sm leading-snug text-slate-800 dark:text-slate-100">{children}</div>
      </div>
    </div>
  )
}
