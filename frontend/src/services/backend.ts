import type { StudyEvent } from '../types'
import type { AvisoProfessor, Materia, Perfil } from '../data/mock'
import type { DadosPanorama } from '../utils/panorama'
import type {
  OpcoesTarefa,
  PedidoResposta,
  RespostaQuestao,
  ResumoDaMateria,
  SessaoExercicios,
  TipoExercicio,
} from './tipos'

export interface ProgressoSync {
  materia: string
  indice: number
  total: number
}

/**
 * O que as telas precisam. Duas implementações com os mesmos tipos:
 * apiMock (dados fictícios, sem backend) e apiReal (fetch na API do Glaux).
 */
export interface Backend {
  getEventos(): Promise<StudyEvent[]>
  getMaterias(): Promise<Materia[]>
  getMateria(id: string): Promise<Materia | undefined>
  getAvisosProfessor(): Promise<AvisoProfessor[]>
  /** Dados brutos do desempenho e do panorama (as contas ficam em utils/). */
  getDadosPanorama(): Promise<DadosPanorama>
  getPerfil(): Promise<Perfil>
  sincronizarCanvas(onProgresso: (p: ProgressoSync) => void): Promise<{ novos: number }>
  sincronizarMateria(id: string): Promise<{ novos: number }>

  listarResumos(): Promise<ResumoDaMateria[]>
  gerarResumo(pedido: { materiaId: string; tema: string }, opcoes?: OpcoesTarefa): Promise<ResumoDaMateria>

  gerarQuestoes(
    pedido: { materiaId: string; topico: string; quantidade: 5 | 10; tipo: TipoExercicio },
    opcoes?: OpcoesTarefa,
  ): Promise<SessaoExercicios>
  responderQuestao(questaoId: string, pedido: PedidoResposta, opcoes?: OpcoesTarefa): Promise<RespostaQuestao>
}
