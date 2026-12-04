import type { Resumo } from '../data/mock'

// Tipos das telas novas (Resumos e Exercícios). Os tipos das telas antigas
// continuam em data/mock.ts e types.ts.

export interface ResumoDaMateria extends Resumo {
  materiaId: string
}

export type TipoExercicio = 'multipla_escolha' | 'dissertativa' | 'misto'

export interface Referencia {
  arquivo: string | null
  pagina: number | null
  paginaFim: number | null
  /** Trecho do material: só vem depois de responder. */
  texto?: string | null
}

export interface Alternativa {
  letra: string
  texto: string
}

export interface Questao {
  id: string
  tipo: 'multipla_escolha' | 'dissertativa'
  enunciado: string
  assunto: string
  referencia: Referencia
  /** Só na múltipla escolha. */
  alternativas?: Alternativa[]
}

export interface SessaoExercicios {
  status: 'ok' | 'sem_material'
  /** Explica por que não vieram questões (status "sem_material"). */
  mensagem: string | null
  sessaoId: string | null
  materiaId: string
  topico: string
  questoes: Questao[]
}

export interface Correcao {
  estado: 'corrigida'
  questaoId: string
  tipo: Questao['tipo']
  acertou: boolean
  classificacao: string
  /** 0 a 1 */
  nota: number
  explicacao: string
  referencia: Referencia
  baixaConfianca: boolean
  aviso: string | null
  /** Letra correta (múltipla escolha). */
  correta?: string
}

/** Dissertativa sem corretor automático: o aluno compara com o trecho e diz se acertou. */
export interface PedidoAutoavaliacao {
  estado: 'autoavaliar'
  questaoId: string
  tipo: 'dissertativa'
  referencia: Referencia
  mensagem: string
}

export type RespostaQuestao = Correcao | PedidoAutoavaliacao

export interface PedidoResposta {
  resposta: string
  autoavaliacao?: 'acertou' | 'errou'
}

/** Opções das tarefas lentas (LLM): cancelar e acompanhar a etapa. */
export interface OpcoesTarefa {
  signal?: AbortSignal
  onEtapa?: (etapa: string) => void
}
