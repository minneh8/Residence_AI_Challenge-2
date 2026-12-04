import { useMemo, useState } from 'react'
import { BookOpen, SearchX, Search, X } from 'lucide-react'
import { motion } from 'motion/react'
import { getMaterias, peekMaterias } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { calcularStatus, normalizar, temPrazoNaSemana } from '../lib/materias'
import { PageHeader } from '../components/PageHeader'
import { SegmentedControl } from '../components/SegmentedControl'
import { MateriaCard } from '../components/materias/MateriaCard'
import { ErroCarregar, Vazio } from '../components/ui/EstadoTela'

type Filtro = 'todas' | 'semana' | 'revisar'

const FILTROS: { id: Filtro; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'semana', label: 'Com prazo esta semana' },
  { id: 'revisar', label: 'Precisa revisar' },
]

export function MateriasPage() {
  // Com cache, a grade já abre preenchida (e a sigla/nome "voltam" do detalhe para o card).
  const { data: materias, loading: carregando, error, recarregar } = useAsync(getMaterias, [], peekMaterias())
  const loading = carregando && !materias
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todas')

  const filtradas = useMemo(() => {
    const termo = normalizar(busca.trim())
    return (materias ?? []).filter((m) => {
      if (termo && !normalizar(m.nome).includes(termo)) return false
      if (filtro === 'semana') return temPrazoNaSemana(m)
      if (filtro === 'revisar') return calcularStatus(m) === 'revisar'
      return true
    })
  }, [materias, busca, filtro])

  const limpar = () => {
    setBusca('')
    setFiltro('todas')
  }

  const total = materias?.length ?? 0

  return (
    <>
      <PageHeader
        title="Matérias"
        subtitle={loading ? 'Carregando…' : `${total} ${total === 1 ? 'matéria' : 'matérias'} neste semestre`}
      />

      {/* layoutScroll: a transição compartilhada considera a rolagem desta área. */}
      <motion.div layoutScroll className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label className="relative block w-full max-w-sm">
            <span className="sr-only">Buscar matéria pelo nome</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar matéria pelo nome"
              className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-9 text-sm text-slate-900 shadow-sm transition-colors duration-200 placeholder:text-slate-500 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <SegmentedControl options={FILTROS} value={filtro} onChange={setFiltro} ariaLabel="Filtrar matérias" />
        </div>

        {error && !materias ? (
          <ErroCarregar erro={error} onTentar={recarregar} />
        ) : loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-60 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" />
            ))}
          </div>
        ) : total === 0 ? (
          <Vazio
            icone={BookOpen}
            titulo="Nenhuma matéria ainda"
            texto="Sincronize o Canvas na tela Início para trazer suas matérias e materiais."
          />
        ) : filtradas.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-14 text-center shadow-sm ring-1 ring-slate-200 transition-colors duration-200 dark:bg-slate-800 dark:ring-slate-700">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              <SearchX className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Nenhuma matéria encontrada</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">Tente outro nome ou outro filtro.</p>
            <button
              type="button"
              onClick={limpar}
              className="mt-1 h-10 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtradas.map((m) => (
              <li key={m.id} className="flex">
                <MateriaCard materia={m} />
              </li>
            ))}
          </ul>
        )}
      </motion.div>
    </>
  )
}
