import { ChevronDown } from 'lucide-react'
import type { Materia } from '../../data/mock'
import { PERIODOS, type Periodo } from '../../utils/desempenho'
import { Segmented } from '../ui/Segmented'

interface Props {
  materias: Materia[]
  materiaId: string
  onMateria: (id: string) => void
  periodo: Periodo
  onPeriodo: (p: Periodo) => void
}

/** Filtro de matéria (select) e de período (segmented). A tela inteira reage aos dois. */
export function FiltrosDesempenho({ materias, materiaId, onMateria, periodo, onPeriodo }: Props) {
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-3">
      <label className="relative block w-full max-w-[16rem] sm:w-auto">
        <span className="sr-only">Matéria</span>
        <select
          value={materiaId}
          onChange={(e) => onMateria(e.target.value)}
          className="glass-subtle h-10 w-full max-w-full appearance-none truncate rounded-xl pl-3.5 pr-9 text-sm font-medium text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-100 [&>option]:bg-white [&>option]:text-slate-900 dark:[&>option]:bg-slate-900 dark:[&>option]:text-slate-100"
        >
          <option value="">Todas as matérias</option>
          {materias.map((m) => (
            <option key={m.id} value={m.id}>
              {m.nome}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
      </label>
      <div className="min-w-0 max-w-full">
        <Segmented options={PERIODOS} value={periodo} onChange={onPeriodo} ariaLabel="Período" layoutId="desempenho-periodo" />
      </div>
    </div>
  )
}
