import type { StudyEvent } from '../types'
import type { AvisoProfessor, Materia, Perfil } from '../data/mock'
import type { DadosPanorama } from '../utils/panorama'
import type { Backend, ProgressoSync } from './backend'
import { ErroApi, esperarJob, get, post, rodarJob } from './http'
import type { Correcao, PedidoAutoavaliacao, Questao, Referencia, RespostaQuestao, ResumoDaMateria } from './tipos'

// Implementação real: chama a API do Glaux (api/ no repositório).

type EventoJson = Omit<StudyEvent, 'start' | 'end'> & { start: string; end: string }

type EtapaJson = { etapa?: string }

interface SessaoJson {
  status: 'ok' | 'sem_material'
  mensagem: string | null
  sessao_id: string | null
  materiaId?: string
  topico?: string
  questoes: Questao[]
}

interface CorrecaoJson {
  estado: 'corrigida'
  questao_id: string
  tipo: Questao['tipo']
  acertou: boolean
  classificacao: string
  nota: number
  explicacao: string
  referencia: Referencia
  baixa_confianca: boolean
  aviso: string | null
  correta?: string
}

interface AutoavaliarJson {
  estado: 'autoavaliar'
  questao_id: string
  tipo: 'dissertativa'
  referencia: Referencia
  mensagem: string
}

const paraCorrecao = (c: CorrecaoJson): Correcao => ({
  estado: 'corrigida',
  questaoId: c.questao_id,
  tipo: c.tipo,
  acertou: c.acertou,
  classificacao: c.classificacao,
  nota: c.nota,
  explicacao: c.explicacao,
  referencia: c.referencia,
  baixaConfianca: c.baixa_confianca,
  aviso: c.aviso,
  correta: c.correta,
})

const etapa = (onEtapa?: (e: string) => void) => (p: Record<string, unknown>) => {
  const e = (p as EtapaJson).etapa
  if (e && onEtapa) onEtapa(e)
}

export const apiReal: Backend = {
  async getEventos() {
    const eventos = await get<EventoJson[]>('/eventos')
    return eventos.map((e) => ({ ...e, start: new Date(e.start), end: new Date(e.end) }))
  },

  getMaterias: () => get<Materia[]>('/materias'),

  async getMateria(id) {
    try {
      return await get<Materia>(`/materias/${encodeURIComponent(id)}`)
    } catch (e) {
      if (e instanceof ErroApi && e.status === 404) return undefined
      throw e
    }
  },

  getAvisosProfessor: () => get<AvisoProfessor[]>('/avisos'),
  getDadosPanorama: () => get<DadosPanorama>('/desempenho/base'),
  getPerfil: () => get<Perfil>('/perfil'),

  async sincronizarCanvas(onProgresso) {
    return rodarJob<{ novos: number }>('/sync', {}, {
      onProgresso: (p) => {
        const prog = p as Partial<ProgressoSync>
        // "Conectando ao Canvas" vem com total 0: a barra continua no estado inicial.
        if (prog.total && prog.indice && prog.materia) {
          onProgresso({ materia: prog.materia, indice: prog.indice, total: prog.total })
        }
      },
    })
  },

  sincronizarMateria: (id) => rodarJob<{ novos: number }>(`/sync/materias/${encodeURIComponent(id)}`, {}),

  listarResumos: () => get<ResumoDaMateria[]>('/resumos'),

  gerarResumo: ({ materiaId, tema }, opcoes = {}) =>
    rodarJob<ResumoDaMateria>('/resumos', { materia_id: materiaId, tema }, {
      signal: opcoes.signal,
      onProgresso: etapa(opcoes.onEtapa),
    }),

  async gerarQuestoes({ materiaId, topico, quantidade, tipo }, opcoes = {}) {
    const s = await rodarJob<SessaoJson>(
      '/questoes',
      { materia_id: materiaId, topico, quantidade, tipo },
      { signal: opcoes.signal, onProgresso: etapa(opcoes.onEtapa) },
    )
    return {
      status: s.status,
      mensagem: s.mensagem,
      sessaoId: s.sessao_id,
      materiaId: s.materiaId ?? materiaId,
      topico: s.topico ?? topico,
      questoes: s.questoes,
    }
  },

  async responderQuestao(questaoId, pedido, opcoes = {}): Promise<RespostaQuestao> {
    const r = await post<CorrecaoJson | AutoavaliarJson | { job_id: string }>(
      `/questoes/${encodeURIComponent(questaoId)}/resposta`,
      pedido,
      opcoes.signal,
    )
    // Dissertativa com corretor automático: a correção roda em segundo plano e,
    // se o juiz falhar, o job devolve um pedido de autoavaliação.
    const c =
      'job_id' in r
        ? await esperarJob<CorrecaoJson | AutoavaliarJson>(r.job_id, { signal: opcoes.signal, onProgresso: etapa(opcoes.onEtapa) })
        : r
    if (c.estado === 'autoavaliar') {
      const a: PedidoAutoavaliacao = {
        estado: 'autoavaliar',
        questaoId: c.questao_id,
        tipo: 'dissertativa',
        referencia: c.referencia,
        mensagem: c.mensagem,
      }
      return a
    }
    return paraCorrecao(c)
  },
}
