import type { ReactNode } from 'react'
import { GlauxLogo } from './GlauxLogo'
import { HeaderActions } from './HeaderActions'

/** Cabeçalho simples das demais páginas: logo, título e as ações da direita. */
export function PageHeader({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <GlauxLogo />
        <div className="min-w-0">
          <h1 className="text-lg font-semibold leading-tight">{title}</h1>
          {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      <HeaderActions />
    </header>
  )
}
