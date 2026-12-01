import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, FileQuestion, FileText, PencilLine } from 'lucide-react'
import { getEventos, getMateria } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { MATERIA_CORES } from '../lib/materiaColors'
import { STATUS_INFO, calcularStatus } from '../lib/materias'
import { TONES } from '../lib/tones'
import { sameWeek } from '../lib/time'
import { PageHeader } from '../components/PageHeader'
import { useToast } from '../components/Toast'
import { AbaMateriais, AbaPrazos, AbaResumos, AbaVisaoGeral } from '../components/materias/MateriaAbas'

type Aba = 'visao-geral' | 'materiais' | 'prazos' | 'resumos'

const ABAS: { id: Aba; label: string }[] = [
  { id: 'visao-geral', label: 'Visão geral' },
  { id: 'materiais', label: 'Materiais' },
  { id: 'prazos', label: 'Prazos' },
  { id: 'resumos', label: 'Resumos' },
]

const voltarLink =
  'inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-400 dark:hover:text-white'

export function MateriaDetalhePage() {
  const { id = '' } = useParams()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const abaParam = params.get('aba')
  const aba: Aba = ABAS.some((a) => a.id === abaParam) ? (abaParam as Aba) : 'visao-geral'

  const { data: materia, loading } = useAsync(() => getMateria(id), [id])
  const { data: eventos } = useAsync(getEventos, [])

  const eventosDaSemana = useMemo(() => {
    const hoje = new Date()
    return (eventos ?? [])
      .filter((e) => e.materiaId === id && sameWeek(e.start, hoje))
      .sort((a, b) => a.start.getTime() - b.start.getTime())
  }, [eventos, id])

  // Cada troca de aba entra no histórico, para o "voltar" do navegador funcionar.
  const mudarAba = (nova: Aba) => setParams(nova === 'visao-geral' ? {} : { aba: nova })

  if (loading) {
    return (
      <>
        <PageHeader title="Matérias" />
        <div className="space-y-4 px-6" aria-hidden="true">
          <div className="h-24 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" />
          <div className="h-64 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700" />
        </div>
      </>
    )
  }

  if (!materia) {
    return (
      <>
        <PageHeader title="Matérias" />
        <div className="px-6 pb-6">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
              <FileQuestion className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Matéria não encontrada</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">O endereço pode estar incorreto ou a matéria foi removida do Canvas.</p>
            <Link
              to="/materias"
              className="mt-1 flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-slate-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar para Matérias
            </Link>
          </div>
        </div>
      </>
    )
  }

  const status = STATUS_INFO[calcularStatus(materia)]

  return (
    <>
      <PageHeader title="Matérias" />

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        <Link to="/materias" className={voltarLink}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Matérias
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-4">
          <div className="flex min-w-0 flex-1 items-stretch gap-4">
            <div className={`w-1.5 shrink-0 rounded-full ${MATERIA_CORES[materia.cor].strip}`} aria-hidden="true" />
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold leading-tight text-slate-900 dark:text-slate-100">{materia.nome}</h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {materia.professor} · <span className={`font-semibold ${TONES[status.tone].text}`}>{status.label}</span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toast('Em breve: integração com o Agente Tutor')}
              className="flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <FileText className="h-4 w-4" aria-hidden="true" /> Gerar resumo
            </button>
            <button
              type="button"
              onClick={() => toast('Em breve: integração com o Agente Gerador')}
              className="flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-slate-900"
            >
              <PencilLine className="h-4 w-4" aria-hidden="true" /> Praticar questões
            </button>
          </div>
        </div>

        <div role="tablist" aria-label="Seções da matéria" className="mt-6 flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-slate-700">
          {ABAS.map((a) => {
            const ativa = a.id === aba
            return (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={ativa}
                onClick={() => mudarAba(a.id)}
                className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
                  ativa
                    ? 'border-blue-600 text-blue-700 dark:border-blue-400 dark:text-blue-300'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-100'
                }`}
              >
                {a.label}
              </button>
            )
          })}
        </div>

        <div role="tabpanel" className="mt-6">
          {aba === 'visao-geral' && <AbaVisaoGeral materia={materia} eventos={eventosDaSemana} />}
          {aba === 'materiais' && <AbaMateriais materia={materia} />}
          {aba === 'prazos' && <AbaPrazos materia={materia} />}
          {aba === 'resumos' && <AbaResumos materia={materia} />}
        </div>
      </div>
    </>
  )
}
