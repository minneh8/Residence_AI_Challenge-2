import { getPanorama } from '../../services/api'
import { useAsync } from '../../hooks/useAsync'
import type { Periodo } from '../../utils/desempenho'
import { cardSolido } from '../ui/estilos'
import { SituacaoSemestre } from './SituacaoSemestre'
import { QuantoFalta } from './QuantoFalta'
import { MapaMaterias } from './MapaMaterias'
import { TempoEstudo } from './TempoEstudo'
import { EvolucaoPorMateria } from './EvolucaoPorMateria'
import { ProximasAvaliacoes } from './ProximasAvaliacoes'
import { Constancia } from './Constancia'
import { BarChart3 } from 'lucide-react'
import { ErroCarregar, Vazio } from '../ui/EstadoTela'

interface Props {
  periodo: Periodo
  /** Filtra o dashboard por uma matéria (clique na bolha ou no mini gráfico). */
  onSelectMateria: (id: string) => void
}

/**
 * Dashboard "Todas as matérias", na ordem das perguntas:
 * vou passar? → onde estou bem ou mal → para onde vai meu tempo → o que vem pela frente.
 */
export function PanoramaGeral({ periodo, onSelectMateria }: Props) {
  const { data, error, recarregar } = useAsync(() => getPanorama({ periodo }), [periodo])

  if (error && !data) return <ErroCarregar erro={error} onTentar={recarregar} />
  if (data && data.quantoFalta.length === 0) {
    return (
      <Vazio
        icone={BarChart3}
        titulo="Nenhuma matéria ainda"
        texto="Sincronize o Canvas na tela Início para ver o panorama do semestre."
      />
    )
  }

  if (!data) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true" aria-label="Carregando panorama">
        <div className={`${cardSolido} skeleton h-44`} />
        <div className={`${cardSolido} skeleton h-80`} />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <SituacaoSemestre situacao={data.situacao} />
      <QuantoFalta linhas={data.quantoFalta} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <MapaMaterias pontos={data.mapa} onSelect={onSelectMateria} />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <TempoEstudo tempo={data.tempo} />
        </div>
      </div>
      <EvolucaoPorMateria evolucao={data.evolucao} geral={data.evolucaoGeral} onSelect={onSelectMateria} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <ProximasAvaliacoes avaliacoes={data.proximas} />
        </div>
        <div className="min-w-0 lg:col-span-6">
          <Constancia constancia={data.constancia} />
        </div>
      </div>
    </div>
  )
}
