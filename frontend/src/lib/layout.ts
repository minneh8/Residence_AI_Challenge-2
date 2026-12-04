import type { StudyEvent } from '../types'

export interface ClusterItem {
  event: StudyEvent
  /** Coluna (raia) ocupada dentro do grupo */
  lane: number
}

/** Grupo de eventos que se sobrepõem no tempo e dividem a largura da coluna. */
export interface Cluster {
  start: Date
  end: Date
  laneCount: number
  items: ClusterItem[]
}

/**
 * Agrupa os eventos de um dia em blocos sobrepostos e distribui cada evento
 * na primeira raia livre do bloco (algoritmo guloso, ordenado por início).
 */
export function layoutDay(events: StudyEvent[]): Cluster[] {
  const sorted = [...events].sort((a, b) => a.start.getTime() - b.start.getTime() || b.end.getTime() - a.end.getTime())
  const clusters: Cluster[] = []
  let atual: Cluster | null = null
  let fimDasRaias: number[] = []

  for (const event of sorted) {
    if (!atual || event.start.getTime() >= atual.end.getTime()) {
      atual = { start: event.start, end: event.end, laneCount: 0, items: [] }
      clusters.push(atual)
      fimDasRaias = []
    }

    let lane = fimDasRaias.findIndex((fim) => fim <= event.start.getTime())
    if (lane === -1) lane = fimDasRaias.length
    fimDasRaias[lane] = event.end.getTime()

    atual.items.push({ event, lane })
    atual.laneCount = Math.max(atual.laneCount, lane + 1)
    if (event.end > atual.end) atual.end = event.end
  }

  return clusters
}
