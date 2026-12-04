import { differenceInCalendarDays } from 'date-fns'
import type { CategoriaMaterial, Materia, Prazo, Topico } from '../data/mock'
import type { Tone } from './tones'
import { fmtPt } from './time'

/** Prazos a até 3 dias ganham destaque âmbar. */
export const DIAS_ATENCAO = 3
/** "Esta semana" = os próximos 7 dias. */
export const DIAS_SEMANA = 7
/** Abaixo disso, o tópico precisa de prática. */
export const LIMITE_REVISAR = 60
/** A partir disso, o desempenho está bom. */
export const LIMITE_BOM = 75

export const CATEGORIAS: Record<CategoriaMaterial, { titulo: string; singular: string; plural: string }> = {
  slide: { titulo: 'Slides', singular: 'slide', plural: 'slides' },
  lista: { titulo: 'Listas', singular: 'lista', plural: 'listas' },
  livro: { titulo: 'Livros', singular: 'livro', plural: 'livros' },
}

/** Dias de calendário entre hoje e a data (0 = hoje, negativo = já passou). */
export const diasAte = (iso: string, agora: Date = new Date()) => differenceInCalendarDays(new Date(iso), agora)

/** "12 dez" */
export const fmtDiaMes = (iso: string) => fmtPt(new Date(iso), 'd MMM').replace('.', '')

/** "hoje", "amanhã", "5 dias" */
export const textoDias = (dias: number) => (dias <= 0 ? 'hoje' : dias === 1 ? 'amanhã' : `${dias} dias`)

/** "em 5 dias", "amanhã", "hoje" */
export const textoEm = (dias: number) => (dias <= 1 ? textoDias(dias) : `em ${textoDias(dias)}`)

/** "vence hoje", "vence amanhã", "vence em 5 dias" */
export const textoVence = (dias: number) => `vence ${textoEm(dias)}`

/** Prazos ainda não entregues e que não passaram, do mais próximo ao mais distante. */
export function prazosPendentes(m: Materia, agora: Date = new Date()): Prazo[] {
  return m.prazos
    .filter((p) => !p.entregue && new Date(p.data) >= agora)
    .sort((a, b) => a.data.localeCompare(b.data))
}

export const proximoPrazo = (m: Materia, agora?: Date): Prazo | undefined => prazosPendentes(m, agora)[0]

export function temPrazoNaSemana(m: Materia, agora: Date = new Date()) {
  const p = proximoPrazo(m, agora)
  return !!p && diasAte(p.data, agora) < DIAS_SEMANA
}

/** Média simples dos acertos por tópico (0 quando não há questões). */
export function acertoGeral(m: Materia) {
  if (m.topicos.length === 0) return 0
  return Math.round(m.topicos.reduce((s, t) => s + t.acertos, 0) / m.topicos.length)
}

/** Faixas: verde (≥ 75%), âmbar (60–74%) e vermelho (< 60%). */
export const toneAcerto = (pct: number): Tone => (pct >= LIMITE_BOM ? 'verde' : pct >= LIMITE_REVISAR ? 'ambar' : 'vermelho')

export const contarCategoria = (m: Materia, c: CategoriaMaterial) => m.materiais.filter((x) => x.categoria === c).length

/** Tópicos do pior para o melhor. */
export const topicosPorAcerto = (m: Materia): Topico[] => [...m.topicos].sort((a, b) => a.acertos - b.acertos)

export type StatusMateria = 'em-dia' | 'atencao' | 'revisar'

export const STATUS_INFO: Record<StatusMateria, { label: string; tone: Tone }> = {
  'em-dia': { label: 'Em dia', tone: 'verde' },
  atencao: { label: 'Atenção', tone: 'ambar' },
  revisar: { label: 'Precisa revisar', tone: 'vermelho' },
}

export function calcularStatus(m: Materia, agora: Date = new Date()): StatusMateria {
  const acerto = acertoGeral(m)
  if (m.topicos.length > 0 && acerto < LIMITE_REVISAR) return 'revisar'
  const p = proximoPrazo(m, agora)
  if ((p && diasAte(p.data, agora) <= DIAS_ATENCAO) || (m.topicos.length > 0 && acerto < LIMITE_BOM)) return 'atencao'
  return 'em-dia'
}

/** Busca sem diferenciar maiúsculas nem acentos. */
export const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

// ---------------------------------------------------------------------------
// Recomendação do card "Foco de agora"
// ---------------------------------------------------------------------------

export type Recomendacao =
  | { tipo: 'praticar-topico'; topico: Topico }
  | { tipo: 'revisar-prova'; prazo: Prazo; dias: number }
  | { tipo: 'em-dia' }

/**
 * A ação mais importante para a matéria agora:
 * 1. o pior tópico, se estiver abaixo de 60%;
 * 2. senão, a prova mais próxima, se for em até 7 dias;
 * 3. senão, seguir praticando.
 */
export function recomendacao(m: Materia, agora: Date = new Date()): Recomendacao {
  const pior = topicosPorAcerto(m)[0]
  if (pior && pior.acertos < LIMITE_REVISAR) return { tipo: 'praticar-topico', topico: pior }

  const prova = prazosPendentes(m, agora).find((p) => p.tipo === 'prova')
  if (prova) {
    const dias = diasAte(prova.data, agora)
    if (dias <= DIAS_SEMANA) return { tipo: 'revisar-prova', prazo: prova, dias }
  }

  return { tipo: 'em-dia' }
}
