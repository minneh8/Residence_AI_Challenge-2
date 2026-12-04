// Classes compartilhadas pelas telas que já usam a base visual (Início e Detalhe da matéria).

/** Card sólido (sem blur) para conteúdo com texto: leitura confortável. */
export const cardSolido =
  'rounded-3xl bg-white/80 shadow-sm ring-1 ring-slate-900/5 dark:bg-slate-900/70 dark:ring-white/10'

/** Botão principal (no máximo um por tela). */
export const botaoPrincipal =
  'inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-contrast shadow-sm transition-colors duration-200 hover:bg-accent-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900'

export const botaoSecundario =
  'inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white/70 px-4 text-sm font-medium text-slate-800 transition-colors duration-200 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-100 dark:hover:bg-white/10'

/** Link de texto discreto ("Ver todos", "Ver semana →"). */
export const linkDiscreto =
  'inline-flex items-center gap-1 rounded-lg text-sm font-medium text-accent-700 transition-colors hover:text-accent-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-300 dark:hover:text-accent-200'

export const textoVazio = 'text-sm text-slate-600 dark:text-slate-400'

/** Botão só com ícone (setas, fechar). */
export const botaoIcone =
  'grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
