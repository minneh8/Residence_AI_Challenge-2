import {
  AVALIACOES,
  AVISOS_PROFESSOR,
  HORAS_DIARIAS,
  HORAS_ESTUDO,
  MATERIAS,
  PERFIL,
  PLANO_AVALIACOES,
  PONTOS_SEMANAIS,
  SEMANAS,
  buildEventos,
} from '../data/mock'
import type { Backend } from './backend'
import { ErroApi } from './http'
import type { Correcao, Questao, RespostaQuestao, ResumoDaMateria } from './tipos'

// Implementação fictícia (VITE_USE_MOCK=true): funciona sem backend.

/** Espera ms, rejeitando com AbortError se o aluno cancelar. */
function delay(ms = 150, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Cancelado pelo usuário.', 'AbortError'))
    const t = window.setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(t)
        reject(new DOMException('Cancelado pelo usuário.', 'AbortError'))
      },
      { once: true },
    )
  })
}

/** ~10% das sincronizações falham, para testar o estado de erro. */
const sorteiaFalha = () => Math.random() < 0.1

/** Quantos materiais novos o Canvas "trouxe" para uma matéria (0 a 2). */
const sorteiaNovos = () => (Math.random() < 0.4 ? 1 + Math.floor(Math.random() * 2) : 0)

const materiaOuErro = (id: string) => {
  const m = MATERIAS.find((x) => x.id === id)
  if (!m) throw new ErroApi('Matéria não encontrada.', undefined, 404)
  return m
}

// Questões geradas nesta sessão do navegador (a "API" fictícia guarda a correta aqui).
const questoesMock = new Map<string, { questao: Questao; correta?: string; trecho: string; materiaId: string }>()

function registrarAcerto(materiaId: string, assunto: string, acertou: boolean) {
  const m = MATERIAS.find((x) => x.id === materiaId)
  if (!m) return
  const t = m.topicos.find((x) => x.nome.toLowerCase() === assunto.toLowerCase())
  // Média móvel simples: cada resposta puxa o percentual 20% na direção do resultado.
  if (t) t.acertos = Math.round(t.acertos * 0.8 + (acertou ? 100 : 0) * 0.2)
  else m.topicos.push({ nome: assunto, acertos: acertou ? 100 : 0 })
}

export const apiMock: Backend = {
  async getEventos() {
    await delay()
    return buildEventos()
  },

  async getMaterias() {
    await delay()
    return MATERIAS.map((m) => ({ ...m }))
  },

  async getMateria(id) {
    await delay()
    const m = MATERIAS.find((x) => x.id === id)
    return m && { ...m }
  },

  async getAvisosProfessor() {
    await delay()
    return AVISOS_PROFESSOR.map((a) => ({ ...a }))
  },

  async getDadosPanorama() {
    await delay()
    return {
      materias: MATERIAS.map((m) => ({ ...m })),
      semanas: SEMANAS,
      pontos: PONTOS_SEMANAIS,
      avaliacoes: AVALIACOES,
      horas: HORAS_ESTUDO,
      plano: PLANO_AVALIACOES,
      horasDiarias: HORAS_DIARIAS,
    }
  },

  async getPerfil() {
    await delay()
    return { ...PERFIL }
  },

  async sincronizarCanvas(onProgresso) {
    const total = MATERIAS.length
    const falharEm = sorteiaFalha() ? Math.floor(Math.random() * total) : -1
    let novos = 0
    for (let i = 0; i < total; i++) {
      const m = MATERIAS[i]
      onProgresso({ materia: m.nome, indice: i + 1, total })
      await delay(600)
      if (i === falharEm) throw new Error(`O Canvas não respondeu ao sincronizar ${m.nome}.`)
      const n = sorteiaNovos()
      m.novosMateriais += n
      m.ultimaSincronizacao = new Date().toISOString()
      novos += n
    }
    PERFIL.ultimaSincronizacao = new Date().toISOString()
    return { novos }
  },

  async sincronizarMateria(id) {
    await delay(1500)
    const m = materiaOuErro(id)
    if (sorteiaFalha()) throw new Error(`Não foi possível sincronizar ${m.nome}. Tente de novo.`)
    const n = sorteiaNovos()
    m.novosMateriais += n
    m.ultimaSincronizacao = new Date().toISOString()
    return { novos: n }
  },

  async listarResumos() {
    await delay()
    return MATERIAS.flatMap((m) => m.resumos.map((r) => ({ ...r, materiaId: m.id })))
  },

  async gerarResumo({ materiaId, tema }, opcoes = {}) {
    const m = materiaOuErro(materiaId)
    opcoes.onEtapa?.('Buscando o material da aula')
    await delay(1200, opcoes.signal)
    opcoes.onEtapa?.('Escrevendo o resumo')
    await delay(1500, opcoes.signal)
    const titulo = tema.charAt(0).toUpperCase() + tema.slice(1)
    const resumo: ResumoDaMateria = {
      id: `mock-r-${Date.now()}`,
      titulo,
      criadoEm: new Date().toISOString(),
      materiaId,
      conteudo: [
        '## Visão Geral da Aula',
        `Resumo de exemplo sobre ${tema} em ${m.nome}. Com o backend ligado, este texto vem do Agente Tutor, a partir dos slides da matéria.`,
        '',
        '## Conceitos-Chave',
        `- O que é ${tema} e por que importa.`,
        `- Como ${tema} se relaciona com os tópicos anteriores.`,
        '',
        '## Aplicações',
        `- Um exemplo prático de ${tema}.`,
        '',
        '## O que costuma cair em provas',
        `- Definir ${tema} com as próprias palavras.`,
      ].join('\n'),
    }
    m.resumos = [resumo, ...m.resumos]
    return resumo
  },

  async gerarQuestoes({ materiaId, topico, quantidade, tipo }, opcoes = {}) {
    materiaOuErro(materiaId)
    opcoes.onEtapa?.('Buscando trechos do material')
    await delay(1000, opcoes.signal)
    opcoes.onEtapa?.('Montando as questões')
    await delay(1400, opcoes.signal)
    const sessaoId = `mock-s-${Date.now()}`
    const questoes: Questao[] = Array.from({ length: quantidade }, (_, i) => {
      const dissertativa = tipo === 'dissertativa' || (tipo === 'misto' && i % 3 === 2)
      const id = `${sessaoId}-q${i + 1}`
      const referencia = { arquivo: `Aula sobre ${topico}.pdf`, pagina: i + 1, paginaFim: i + 1 }
      const trecho = `Trecho de exemplo do material sobre ${topico} (página ${i + 1}).`
      if (dissertativa) {
        const q: Questao = { id, tipo: 'dissertativa', enunciado: `Explique, com suas palavras, um ponto importante de ${topico} (questão ${i + 1}).`, assunto: topico, referencia }
        questoesMock.set(id, { questao: q, trecho, materiaId })
        return q
      }
      const correta = 'ABCD'[i % 4]
      const q: Questao = {
        id,
        tipo: 'multipla_escolha',
        enunciado: `Sobre ${topico}, qual alternativa está correta? (questão ${i + 1})`,
        assunto: topico,
        referencia,
        alternativas: ['A', 'B', 'C', 'D'].map((letra) => ({
          letra,
          texto: letra === correta ? `Afirmação correta sobre ${topico}.` : `Afirmação incorreta ${letra} sobre ${topico}.`,
        })),
      }
      questoesMock.set(id, { questao: q, correta, trecho, materiaId })
      return q
    })
    return { status: 'ok', mensagem: null, sessaoId, materiaId, topico, questoes }
  },

  async responderQuestao(questaoId, pedido, opcoes = {}): Promise<RespostaQuestao> {
    const item = questoesMock.get(questaoId)
    if (!item) throw new ErroApi('Questão não encontrada.', 'Gere as questões de novo.', 404)
    const { questao, correta, trecho, materiaId } = item
    const referencia = { ...questao.referencia, texto: trecho }
    await delay(400, opcoes.signal)

    if (questao.tipo === 'multipla_escolha') {
      const letra = pedido.resposta.trim().toUpperCase()
      const acertou = letra === correta
      registrarAcerto(materiaId, questao.assunto, acertou)
      const certa = questao.alternativas?.find((a) => a.letra === correta)
      const c: Correcao = {
        estado: 'corrigida',
        questaoId,
        tipo: questao.tipo,
        acertou,
        classificacao: acertou ? 'correta' : 'incorreta',
        nota: acertou ? 1 : 0,
        explicacao: acertou ? 'Resposta correta.' : `Resposta incorreta. A correta é ${correta}) ${certa?.texto ?? ''}\nRevise: ${referencia.arquivo}, p. ${referencia.pagina}.`,
        referencia,
        baixaConfianca: false,
        aviso: null,
        correta,
      }
      return c
    }

    if (!pedido.resposta.trim()) throw new ErroApi('Resposta em branco.', 'Escreva sua resposta antes de enviar.', 422)
    if (!pedido.autoavaliacao) {
      return {
        estado: 'autoavaliar',
        questaoId,
        tipo: 'dissertativa',
        referencia,
        mensagem: 'Compare sua resposta com o trecho do material e diga se acertou.',
      }
    }
    const acertou = pedido.autoavaliacao === 'acertou'
    registrarAcerto(materiaId, questao.assunto, acertou)
    return {
      estado: 'corrigida',
      questaoId,
      tipo: 'dissertativa',
      acertou,
      classificacao: acertou ? 'correta' : 'incorreta',
      nota: acertou ? 1 : 0,
      explicacao: `Autoavaliação registrada. Revise: ${referencia.arquivo}, p. ${referencia.pagina}.`,
      referencia,
      baixaConfianca: true,
      aviso: 'Correção com baixa confiança. Confira com o professor.',
    }
  },
}
