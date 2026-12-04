import { memo, useCallback, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'motion/react'
import { ChevronDown, NotebookPen, Search, SearchX, Sparkles, X } from 'lucide-react'
import type { Materia } from '../data/mock'
import { getMaterias, listarResumos, peekMaterias } from '../services/api'
import type { ResumoDaMateria } from '../services/tipos'
import { useAsync } from '../hooks/useAsync'
import { MATERIA_CORES } from '../lib/materiaColors'
import { fmtDiaMes, normalizar } from '../lib/materias'
import { modalSpring, useMotionPresets } from '../lib/motion'
import { PageHeader } from '../components/PageHeader'
import { ModalResumo, resumoLayoutId } from '../components/resumos/ModalResumo'
import { ModalGerarResumo } from '../components/resumos/ModalGerarResumo'
import { previaResumo } from '../components/resumos/TextoResumo'
import { ErroCarregar, Vazio } from '../components/ui/EstadoTela'
import { botaoPrincipal, botaoSecundario, cardSolido } from '../components/ui/estilos'
import { campoSelect, campoTexto } from '../components/ui/campos'

/**
 * Todos os resumos do Agente Tutor: filtro por matéria, busca, grade de cards,
 * "Gerar resumo" (modal) e leitura no modal grande.
 * Link: /resumos?materia=<id>&gerar=1&tema=<tema> já abre o modal preenchido.
 */
export function ResumosPage() {
  const [params, setParams] = useSearchParams()
  const materiaFiltro = params.get('materia') ?? ''
  const gerarAberto = params.get('gerar') === '1'
  const temaInicial = params.get('tema') ?? undefined

  const materiasQ = useAsync(getMaterias, [], peekMaterias())
  const resumosQ = useAsync(listarResumos, [])
  const [novos, setNovos] = useState<ResumoDaMateria[]>([])
  const [busca, setBusca] = useState('')
  const [aberto, setAberto] = useState<{ resumo: ResumoDaMateria; comOrigem: boolean } | null>(null)
  const { staggerList } = useMotionPresets()

  const materias = materiasQ.data
  const porId = useMemo(() => new Map((materias ?? []).map((m) => [m.id, m])), [materias])

  const todos = useMemo(() => {
    const vistos = new Set<string>()
    return [...novos, ...(resumosQ.data ?? [])]
      .filter((r) => !vistos.has(r.id) && vistos.add(r.id))
      .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
  }, [novos, resumosQ.data])

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    return todos.filter((r) => {
      if (materiaFiltro && r.materiaId !== materiaFiltro) return false
      if (!termo) return true
      return normalizar(`${r.titulo} ${r.conteudo}`).includes(termo)
    })
  }, [todos, materiaFiltro, busca])

  const mudarParams = (mudar: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(params)
    mudar(p)
    setParams(p, { replace: true })
  }
  const filtrarMateria = (id: string) => mudarParams((p) => (id ? p.set('materia', id) : p.delete('materia')))
  const abrirGerar = () => mudarParams((p) => p.set('gerar', '1'))
  const fecharGerar = useCallback(
    () =>
      setParams(
        (atual) => {
          const p = new URLSearchParams(atual)
          p.delete('gerar')
          p.delete('tema')
          return p
        },
        { replace: true },
      ),
    [setParams],
  )

  const aoGerar = (r: ResumoDaMateria) => {
    setNovos((n) => [r, ...n])
    fecharGerar()
    setAberto({ resumo: r, comOrigem: false })
  }

  const carregando = (!materias && materiasQ.loading) || (!resumosQ.data && resumosQ.loading)
  const erro = (!materias && materiasQ.error) || (!resumosQ.data && resumosQ.error)
  const recarregar = () => {
    materiasQ.recarregar()
    resumosQ.recarregar()
  }
  const semMaterias = materias !== undefined && materias.length === 0

  return (
    <>
      <PageHeader
        title="Resumos"
        subtitle={carregando ? 'Carregando…' : `${todos.length} ${todos.length === 1 ? 'resumo gerado' : 'resumos gerados'} pelo Agente Tutor`}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-12">
            <label className="relative block md:col-span-5">
              <span className="sr-only">Buscar nos resumos</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por título ou conteúdo"
                className={`${campoTexto} pl-10 pr-9 [&::-webkit-search-cancel-button]:hidden`}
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
            <div className="relative md:col-span-4">
              <label htmlFor="filtro-materia" className="sr-only">
                Filtrar por matéria
              </label>
              <select id="filtro-materia" value={materiaFiltro} onChange={(e) => filtrarMateria(e.target.value)} className={campoSelect}>
                <option value="">Todas as matérias</option>
                {(materias ?? []).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            </div>
            <div className="md:col-span-3 md:flex md:justify-end">
              <button type="button" onClick={abrirGerar} disabled={!materias?.length} className={`${botaoPrincipal} h-10 w-full justify-center disabled:opacity-50 md:w-auto`}>
                <Sparkles className="h-4 w-4" aria-hidden="true" /> Gerar resumo
              </button>
            </div>
          </div>

          {erro ? (
            <ErroCarregar erro={erro} onTentar={recarregar} />
          ) : carregando ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" role="status" aria-label="Carregando resumos">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className={`${cardSolido} skeleton h-44`} />
              ))}
            </div>
          ) : semMaterias ? (
            <Vazio icone={NotebookPen} titulo="Nenhuma matéria ainda" texto="Sincronize o Canvas na tela Início para gerar resumos do material das aulas." />
          ) : todos.length === 0 ? (
            <Vazio
              icone={NotebookPen}
              titulo="Nenhum resumo ainda"
              texto="Escolha uma matéria e um tema: o Agente Tutor monta um resumo a partir dos slides, com as fontes."
              acao={
                <button type="button" onClick={abrirGerar} className={botaoSecundario}>
                  <Sparkles className="h-4 w-4" aria-hidden="true" /> Gerar o primeiro resumo
                </button>
              }
            />
          ) : filtrados.length === 0 ? (
            <Vazio
              icone={SearchX}
              titulo="Nenhum resumo encontrado"
              texto="Tente outra busca ou outra matéria."
              acao={
                <button
                  type="button"
                  onClick={() => {
                    setBusca('')
                    filtrarMateria('')
                  }}
                  className={botaoSecundario}
                >
                  Limpar filtros
                </button>
              }
            />
          ) : (
            <motion.ul variants={staggerList.container} initial="hidden" animate="show" className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtrados.map((r) => (
                <motion.li key={r.id} variants={staggerList.item} className="flex">
                  <CardResumo resumo={r} materia={porId.get(r.materiaId)} onAbrir={(res) => setAberto({ resumo: res, comOrigem: true })} />
                </motion.li>
              ))}
            </motion.ul>
          )}
        </div>
      </div>

      <ModalGerarResumo
        open={gerarAberto && !!materias?.length}
        materias={materias ?? []}
        materiaInicial={materiaFiltro || undefined}
        temaInicial={temaInicial}
        onClose={fecharGerar}
        onGerado={aoGerar}
      />
      <ModalResumo
        resumo={aberto?.resumo ?? null}
        materia={aberto ? porId.get(aberto.resumo.materiaId) : undefined}
        comOrigem={aberto?.comOrigem ?? true}
        onClose={() => setAberto(null)}
      />
    </>
  )
}

const CardResumo = memo(function CardResumo({
  resumo,
  materia,
  onAbrir,
}: {
  resumo: ResumoDaMateria
  materia: Materia | undefined
  onAbrir: (r: ResumoDaMateria) => void
}) {
  const { hoverLift } = useMotionPresets()
  const cor = materia ? MATERIA_CORES[materia.cor] : undefined
  return (
    <motion.button
      type="button"
      layoutId={resumoLayoutId(resumo.id)}
      onClick={() => onAbrir(resumo)}
      aria-haspopup="dialog"
      {...hoverLift}
      transition={{ ...hoverLift.transition, layout: modalSpring }}
      style={{ borderRadius: 24 }}
      className={`${cardSolido} flex h-full w-full flex-col p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500`}
    >
      <span className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${cor?.strip ?? 'bg-slate-400'}`} aria-hidden="true" />
        <span className="truncate">{materia?.nome ?? 'Matéria'}</span>
        <span className="ml-auto shrink-0">{fmtDiaMes(resumo.criadoEm)}</span>
      </span>
      <span className="mt-3 text-base font-semibold leading-snug text-slate-900 dark:text-slate-100">{resumo.titulo}</span>
      <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{previaResumo(resumo.conteudo)}</span>
    </motion.button>
  )
})
