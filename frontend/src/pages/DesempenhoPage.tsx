import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useMotionPresets } from '../lib/motion'
import { PanoramaGeral } from '../components/panorama/PanoramaGeral'
import { getDesempenho, getMaterias, peekMaterias } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import type { Periodo } from '../utils/desempenho'
import { PageHeader } from '../components/PageHeader'
import { cardSolido } from '../components/ui/estilos'
import { FiltrosDesempenho } from '../components/desempenho/FiltrosDesempenho'
import { LegendaFontes } from '../components/desempenho/LegendaFontes'
import { CardsResumo } from '../components/desempenho/CardsResumo'
import { GraficoEvolucao } from '../components/desempenho/GraficoEvolucao'
import { RankingMaterias } from '../components/desempenho/RankingMaterias'
import { TopicosRevisar } from '../components/desempenho/TopicosRevisar'
import { Insights } from '../components/desempenho/Insights'
import { ErroCarregar } from '../components/ui/EstadoTela'

export function DesempenhoPage() {
  const [materiaId, setMateriaId] = useState('')
  const [periodo, setPeriodo] = useState<Periodo>('3m')

  const { pageTransition } = useMotionPresets()
  const scrollRef = useRef<HTMLDivElement>(null)

  const { data: materias } = useAsync(getMaterias, [], peekMaterias())
  // O dashboard de uma matéria só carrega quando há matéria escolhida.
  const { data, error, recarregar } = useAsync(
    () => (materiaId ? getDesempenho({ materiaId, periodo }) : Promise.resolve(undefined)),
    [materiaId, periodo],
  )

  /** Clique numa bolha ou mini gráfico: filtra pela matéria e volta ao topo. */
  const selecionar = (id: string) => {
    setMateriaId(id)
    scrollRef.current?.scrollTo({ top: 0 })
  }

  return (
    <>
      <PageHeader title="Desempenho" subtitle="Como você está indo e o que fazer a seguir" />

      {/* layoutScroll: a transição compartilhada (ranking → matéria) considera a rolagem. */}
      <motion.div ref={scrollRef} layoutScroll className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <LegendaFontes />
            <FiltrosDesempenho
              materias={materias ?? []}
              materiaId={materiaId}
              onMateria={setMateriaId}
              periodo={periodo}
              onPeriodo={setPeriodo}
            />
          </div>

          {/* "Todas as matérias": visão panorâmica. Uma matéria: o dashboard detalhado. Troca com fade + 8 px. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={materiaId ? 'materia' : 'todas'} variants={pageTransition} initial="initial" animate="animate" exit="exit">
              {!materiaId ? (
                <PanoramaGeral periodo={periodo} onSelectMateria={selecionar} />
              ) : error && !data ? (
                <ErroCarregar erro={error} onTentar={recarregar} />
              ) : !data ? (
                <Esqueleto />
              ) : (
                <div className="flex flex-col gap-6">
                  <CardsResumo resumo={data.resumo} />
                  <GraficoEvolucao serie={data.serieEvolucao} subtitulo={data.subtitulo} />
                  <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                    <div className="min-w-0 lg:col-span-7">
                      <RankingMaterias linhas={data.rankingMaterias} />
                    </div>
                    <div className="min-w-0 lg:col-span-5">
                      <TopicosRevisar topicos={data.topicosRevisar} />
                    </div>
                  </div>
                  <Insights insights={data.insights} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  )
}

function Esqueleto() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Carregando desempenho">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={`${cardSolido} skeleton h-28`} />
        ))}
      </div>
      <div className={`${cardSolido} skeleton h-[380px]`} />
    </div>
  )
}
