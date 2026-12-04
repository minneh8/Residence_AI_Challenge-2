import type { StudyEvent } from '../types'
import { calcularDesempenho, type Desempenho, type Periodo } from '../utils/desempenho'
import { calcularPanorama, type Panorama } from '../utils/panorama'
import type { AvisoProfessor, Materia, Perfil } from '../data/mock'
import type { Backend, ProgressoSync } from './backend'
import { apiMock } from './apiMock'
import { apiReal } from './apiReal'
import type { OpcoesTarefa, PedidoResposta, RespostaQuestao, ResumoDaMateria, SessaoExercicios, TipoExercicio } from './tipos'

// Camada de acesso a dados das telas. VITE_USE_MOCK=true usa os dados fictícios;
// senão, a API do Glaux (proxy /api → http://localhost:8000). Os tipos são os mesmos.

export type { ProgressoSync } from './backend'
export { ehCancelamento, textoDoErro, ErroApi } from './http'

export const USANDO_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const backend: Backend = USANDO_MOCK ? apiMock : apiReal

// Último resultado de cada leitura de matéria. Permite abrir a tela já com
// dados (sem skeleton) e é o que deixa a transição compartilhada entre o card
// da grade e o hero do detalhe acontecer no mesmo quadro.
let cacheLista: Materia[] | undefined
const cacheMateria = new Map<string, Materia>()

const guardar = (materias: Materia[]) => materias.forEach((m) => cacheMateria.set(m.id, m))

export function getEventos(): Promise<StudyEvent[]> {
  return backend.getEventos()
}

export async function getMaterias(): Promise<Materia[]> {
  const lista = await backend.getMaterias()
  cacheLista = lista
  guardar(lista)
  return lista
}

export async function getMateria(id: string): Promise<Materia | undefined> {
  const m = await backend.getMateria(id)
  if (m) cacheMateria.set(id, m)
  return m
}

/** Leitura síncrona do cache (undefined se ainda não carregou). */
export const peekMaterias = () => cacheLista
export const peekMateria = (id: string) => cacheMateria.get(id)

export function getAvisosProfessor(): Promise<AvisoProfessor[]> {
  return backend.getAvisosProfessor()
}

/** Desempenho já agregado (os cálculos ficam em utils/desempenho.ts). */
export async function getDesempenho(filtro: { materiaId?: string; periodo: Periodo }): Promise<Desempenho> {
  const dados = await backend.getDadosPanorama()
  // Alimenta o cache: o clique numa matéria do ranking abre o detalhe já preenchido.
  guardar(dados.materias)
  return calcularDesempenho(dados, filtro)
}

/** Visão panorâmica do semestre ("Todas as matérias"), já agregada (utils/panorama.ts). */
export async function getPanorama({ periodo }: { periodo: Periodo }): Promise<Panorama> {
  const dados = await backend.getDadosPanorama()
  guardar(dados.materias)
  return calcularPanorama(dados, periodo)
}

export function getPerfil(): Promise<Perfil> {
  return backend.getPerfil()
}

export function sincronizarCanvas(onProgresso: (p: ProgressoSync) => void): Promise<{ novos: number }> {
  return backend.sincronizarCanvas(onProgresso)
}

export function sincronizarMateria(id: string): Promise<{ novos: number }> {
  return backend.sincronizarMateria(id)
}

// --- Resumos (Agente Tutor) --------------------------------------------------

export function listarResumos(): Promise<ResumoDaMateria[]> {
  return backend.listarResumos()
}

export async function gerarResumo(pedido: { materiaId: string; tema: string }, opcoes?: OpcoesTarefa): Promise<ResumoDaMateria> {
  const r = await backend.gerarResumo(pedido, opcoes)
  // A matéria em cache passa a ter o resumo novo (aba Resumos do detalhe).
  const m = cacheMateria.get(pedido.materiaId)
  if (m && !m.resumos.some((x) => x.id === r.id)) m.resumos = [r, ...m.resumos]
  return r
}

// --- Exercícios (Agente Gerador) ---------------------------------------------

export function gerarQuestoes(
  pedido: { materiaId: string; topico: string; quantidade: 5 | 10; tipo: TipoExercicio },
  opcoes?: OpcoesTarefa,
): Promise<SessaoExercicios> {
  return backend.gerarQuestoes(pedido, opcoes)
}

export function responderQuestao(questaoId: string, pedido: PedidoResposta, opcoes?: OpcoesTarefa): Promise<RespostaQuestao> {
  return backend.responderQuestao(questaoId, pedido, opcoes)
}
