import { useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, FileQuestion } from 'lucide-react'
import type { Materia } from '../data/mock'
import { getMateria, peekMateria } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { MATERIA_CORES } from '../lib/materiaColors'
import { useMotionPresets } from '../lib/motion'
import { PageHeader } from '../components/PageHeader'
import { GlassPanel } from '../components/ui/GlassPanel'
import { Segmented } from '../components/ui/Segmented'
import { useAmbientColor } from '../components/ui/AmbientBackground'
import { MateriaHero } from '../components/materias/detalhe/MateriaHero'
import { FocoAgora } from '../components/materias/detalhe/FocoAgora'
import { PrazosLateral, Topicos } from '../components/materias/detalhe/VisaoGeral'
import { Materiais } from '../components/materias/detalhe/Materiais'
import { Resumos } from '../components/materias/detalhe/Resumos'
import { botaoPrincipal } from '../components/materias/detalhe/comum'
import { ErroCarregar } from '../components/ui/EstadoTela'

type Aba = 'visao-geral' | 'materiais' | 'resumos'

const ABAS: { id: Aba; label: string }[] = [
  { id: 'visao-geral', label: 'Visão geral' },
  { id: 'materiais', label: 'Materiais' },
  { id: 'resumos', label: 'Resumos' },
]

const voltarLink =
  'inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:text-white'

/**
 * Detalhe da matéria em grid de 12 colunas (uma coluna abaixo de 1024 px):
 * hero (8) + foco de agora (4) → abas → conteúdo (8) + coluna lateral (4).
 */
export function MateriaDetalhePage() {
  const { id = '' } = useParams()
  const { data, loading, error, recarregar } = useAsync(() => getMateria(id), [id], peekMateria(id))
  const materia = data?.id === id ? data : undefined

  useAmbientColor(materia ? MATERIA_CORES[materia.cor].hex : undefined)

  return (
    <>
      <PageHeader title="Matérias" />
      {/* layoutScroll: a sigla e o nome "voam" do card para o hero considerando a rolagem. */}
      <motion.div layoutScroll className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-3 sm:px-6">
          {materia ? (
            <Conteudo materia={materia} />
          ) : loading ? (
            <Carregando />
          ) : error ? (
            <ErroCarregar erro={error} onTentar={recarregar} />
          ) : (
            <NaoEncontrada />
          )}
        </div>
      </motion.div>
    </>
  )
}

function Conteudo({ materia }: { materia: Materia }) {
  const [params, setParams] = useSearchParams()
  const { staggerList, slideTab, fadeIn } = useMotionPresets()

  const abaParam = params.get('aba')
  const aba: Aba = ABAS.some((a) => a.id === abaParam) ? (abaParam as Aba) : 'visao-geral'
  // Cada troca de aba entra no histórico, para o "voltar" do navegador funcionar.
  const mudarAba = (nova: Aba) => setParams(nova === 'visao-geral' ? {} : { aba: nova })

  // Direção da troca (1 = aba à direita, -1 = à esquerda): o conteúdo entra por esse lado.
  const indice = ABAS.findIndex((a) => a.id === aba)
  const anterior = useRef({ indice, dir: 1 })
  if (anterior.current.indice !== indice) {
    anterior.current = { indice, dir: indice > anterior.current.indice ? 1 : -1 }
  }
  const dir = anterior.current.dir

  // Aba cujo layout está na tela. Só muda quando o conteúdo antigo terminou de sair:
  // assim a coluna principal não muda de largura com o conteúdo ainda visível.
  const [abaExibida, setAbaExibida] = useState(aba)
  const comLateral = abaExibida === 'visao-geral'

  return (
    <div className="space-y-6">
      <Link to="/materias" className={voltarLink}>
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Matérias
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Itens do grid esticam: hero e foco ficam com a mesma altura. */}
        <div className="min-w-0 lg:col-span-8">
          <MateriaHero materia={materia} />
        </div>

        <motion.div variants={staggerList.container} initial="hidden" animate="show" className="min-w-0 lg:col-span-4">
          <motion.div variants={staggerList.item} className="h-full">
            <FocoAgora materia={materia} />
          </motion.div>
        </motion.div>

        <motion.div variants={staggerList.container} initial="hidden" animate="show" className="min-w-0 lg:col-span-12">
          <motion.div variants={staggerList.item}>
            <Segmented
              options={ABAS}
              value={aba}
              onChange={mudarAba}
              ariaLabel="Seções da matéria"
              layoutId="materia-aba"
              idPrefix="materia"
            />
          </motion.div>
        </motion.div>

        <div className={`min-w-0 ${comLateral ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          <AnimatePresence mode="wait" custom={dir} initial={false} onExitComplete={() => setAbaExibida(aba)}>
            <motion.div
              key={aba}
              role="tabpanel"
              id="materia-panel"
              aria-labelledby={`materia-tab-${aba}`}
              custom={dir}
              variants={slideTab}
              initial="enter"
              animate="center"
              exit="exit"
            >
              {aba === 'visao-geral' && <Topicos materia={materia} />}
              {aba === 'materiais' && <Materiais materia={materia} />}
              {aba === 'resumos' && <Resumos materia={materia} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Coluna lateral fora do AnimatePresence das abas: não pisca quando só o conteúdo principal muda. */}
        <AnimatePresence initial={false}>
          {comLateral && (
            <motion.aside
              key="lateral"
              variants={fadeIn}
              initial="initial"
              animate="animate"
              exit="exit"
              aria-label="Prazos da matéria"
              className="min-w-0 lg:sticky lg:top-6 lg:col-span-4 lg:self-start"
            >
              <PrazosLateral materia={materia} />
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** Skeletons no formato do hero e de 3 linhas. */
function Carregando() {
  return (
    <div className="space-y-6" role="status" aria-label="Carregando matéria">
      <div className="skeleton h-5 w-24 rounded-full" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="skeleton h-48 rounded-3xl lg:col-span-8" />
        <div className="skeleton h-48 rounded-3xl lg:col-span-4" />
        <div className="skeleton h-10 w-72 rounded-2xl lg:col-span-12" />
        <div className="skeleton h-64 rounded-3xl lg:col-span-8" />
        <div className="skeleton h-40 rounded-3xl lg:col-span-4" />
      </div>
      <span className="sr-only">Carregando…</span>
    </div>
  )
}

function NaoEncontrada() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <GlassPanel as="section" className="flex w-full max-w-md flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-slate-900/[0.05] text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
          <FileQuestion className="h-6 w-6" aria-hidden="true" />
        </span>
        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">Matéria não encontrada</h1>
        <p className="text-sm text-slate-700 dark:text-slate-300">O endereço pode estar incorreto ou a matéria foi removida do Canvas.</p>
        <Link to="/materias" className={`${botaoPrincipal} mt-2`}>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar para Matérias
        </Link>
      </GlassPanel>
    </div>
  )
}
