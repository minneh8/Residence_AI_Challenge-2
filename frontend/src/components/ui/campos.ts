// Campos de formulário com a mesma base visual da busca de Matérias.

export const campoTexto =
  'h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 shadow-sm transition-colors duration-200 placeholder:text-slate-500 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400'

/** Use com um ChevronDown absoluto à direita (o select nativo perde a seta com appearance-none). */
export const campoSelect = `${campoTexto} appearance-none pr-9`

export const rotuloCampo = 'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400'

/** Pílula clicável (sugestões de tema/tópico). */
export const chip = (ativo: boolean) =>
  `inline-flex h-8 max-w-full items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
    ativo
      ? 'border-accent-500 bg-accent/10 text-accent-800 dark:text-accent-200'
      : 'border-slate-300 bg-white/70 text-slate-700 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10'
  }`
