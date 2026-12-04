import { FONTE_INFO, useCoresDesempenho, type Fonte } from '../../lib/fontes'

/** Legenda fixa: azul claro = Glaux, amarelo = Professor (vale para a tela inteira). */
export function LegendaFontes() {
  const cores = useCoresDesempenho()
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Legenda das cores">
      {(['glaux', 'professor'] as Fonte[]).map((f) => {
        const { label, descricao, icon: Icone } = FONTE_INFO[f]
        return (
          <li key={f} className="flex items-center gap-2 text-sm">
            <span className="grid h-7 w-7 place-items-center rounded-full" style={{ backgroundColor: `${cores[f].linha}33` }}>
              <Icone className="h-4 w-4" style={{ color: cores[f].texto }} aria-hidden="true" />
            </span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{label}</span>
            <span className="hidden text-slate-600 dark:text-slate-400 sm:inline">· {descricao}</span>
          </li>
        )
      })}
    </ul>
  )
}
