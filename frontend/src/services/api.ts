import type { StudyEvent } from '../types'
import { MATERIAS, PERFIL, buildEventos, type Materia, type Perfil } from '../data/mock'

// Camada de acesso a dados. Por enquanto devolve o mock; depois é só trocar
// o corpo destas funções por chamadas ao backend.

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms))

/** ~10% das sincronizações falham, para testar o estado de erro. */
const sorteiaFalha = () => Math.random() < 0.1

/** Quantos materiais novos o Canvas "trouxe" para uma matéria (0 a 2). */
const sorteiaNovos = () => (Math.random() < 0.4 ? 1 + Math.floor(Math.random() * 2) : 0)

export async function getEventos(): Promise<StudyEvent[]> {
  await delay()
  return buildEventos()
}

export async function getMaterias(): Promise<Materia[]> {
  await delay()
  return MATERIAS.map((m) => ({ ...m }))
}

export async function getMateria(id: string): Promise<Materia | undefined> {
  await delay()
  const m = MATERIAS.find((x) => x.id === id)
  return m && { ...m }
}

export async function getPerfil(): Promise<Perfil> {
  await delay()
  return { ...PERFIL }
}

export interface ProgressoSync {
  materia: string
  indice: number
  total: number
}

export async function sincronizarCanvas(onProgresso: (p: ProgressoSync) => void): Promise<{ novos: number }> {
  // TODO: trocar pelo endpoint do backend (scripts/sincronizar.py)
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
}

export async function sincronizarMateria(id: string): Promise<{ novos: number }> {
  // TODO: trocar pelo endpoint do backend (scripts/sincronizar.py)
  await delay(1500)
  const m = MATERIAS.find((x) => x.id === id)
  if (!m) throw new Error('Matéria não encontrada.')
  if (sorteiaFalha()) throw new Error(`Não foi possível sincronizar ${m.nome}. Tente de novo.`)
  const n = sorteiaNovos()
  m.novosMateriais += n
  m.ultimaSincronizacao = new Date().toISOString()
  return { novos: n }
}
