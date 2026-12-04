import type { ReactNode } from 'react'
import { ClipboardCheck, FolderKanban, ListChecks, type LucideIcon } from 'lucide-react'
import type { Prazo } from '../../../data/mock'

export { botaoPrincipal, botaoSecundario, cardSolido, linkDiscreto, textoVazio } from '../../ui/estilos'

export function TituloSecao({ id, children, extra }: { id: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 id={id} className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        {children}
      </h2>
      {extra && <span className="text-xs text-slate-600 dark:text-slate-400">{extra}</span>}
    </div>
  )
}

export const PRAZO_ICONE: Record<Prazo['tipo'], LucideIcon> = {
  prova: ClipboardCheck,
  lista: ListChecks,
  trabalho: FolderKanban,
}

export const PRAZO_ROTULO: Record<Prazo['tipo'], string> = {
  prova: 'Prova',
  lista: 'Lista',
  trabalho: 'Trabalho',
}
