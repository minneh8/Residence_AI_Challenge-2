import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle2, Clock, PencilLine, Presentation, type LucideIcon } from 'lucide-react'
import type { CategoriaMaterial, Materia } from '../../data/mock'
import { MATERIA_CORES } from '../../lib/materiaColors'
import {
  CATEGORIAS,
  DIAS_ATENCAO,
  DIAS_SEMANA,
  acertoGeral,
  calcularStatus,
  contarCategoria,
  diasAte,
  proximoPrazo,
  textoVence,
} from '../../lib/materias'
import { StatusChip } from './StatusChip'
import { AcertoBar } from './AcertoBar'

const CONTADORES: { categoria: CategoriaMaterial; icon: LucideIcon }[] = [
  { categoria: 'slide', icon: Presentation },
  { categoria: 'lista', icon: PencilLine },
  { categoria: 'livro', icon: BookOpen },
]

export function MateriaCard({ materia }: { materia: Materia }) {
  const status = calcularStatus(materia)
  const prazo = proximoPrazo(materia)
  const dias = prazo ? diasAte(prazo.data) : null
  const prazoNaSemana = prazo && dias !== null && dias < DIAS_SEMANA

  return (
    <Link
      to={`/materias/${materia.id}`}
      className="group flex w-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition-[box-shadow,transform,background-color] duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-slate-800 dark:ring-slate-700 dark:hover:ring-slate-500"
    >
      <div className={`h-1.5 ${MATERIA_CORES[materia.cor].strip}`} aria-hidden="true" />

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100" title={materia.nome}>
              {materia.nome}
            </h2>
            <p className="truncate text-sm text-slate-600 dark:text-slate-400" title={materia.professor}>
              {materia.professor}
            </p>
          </div>
          <StatusChip status={status} />
        </div>

        {prazoNaSemana ? (
          <p
            className={`flex items-center gap-2 text-sm font-medium ${
              dias! <= DIAS_ATENCAO ? 'text-amber-700 dark:text-amber-400' : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate" title={`${prazo.titulo} · ${textoVence(dias!)}`}>
              {prazo.titulo} · {textoVence(dias!)}
            </span>
          </p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Sem prazos esta semana
          </p>
        )}

        <div className="mt-auto">
          <AcertoBar label="Acertos" pct={acertoGeral(materia)} />
        </div>
      </div>

      <div className="flex items-center gap-5 border-t border-slate-200 px-5 py-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
        {CONTADORES.map(({ categoria, icon: Icon }) => {
          const n = contarCategoria(materia, categoria)
          const nome = n === 1 ? CATEGORIAS[categoria].singular : CATEGORIAS[categoria].plural
          return (
            <span key={categoria} className="flex items-center gap-1.5" title={`${n} ${nome}`}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">{n}</span>
              <span className="sr-only">{nome}</span>
            </span>
          )
        })}
      </div>
    </Link>
  )
}
