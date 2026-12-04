import type { Materia } from '../data/mock'
import { topicosPorAcerto } from './materias'

const semExtensao = (nome: string) => nome.replace(/\.(pdf|pptx?|docx?)$/i, '').trim()

/** Temas para sugerir: tópicos com menos acertos primeiro, depois as aulas (slides) mais recentes. */
export function sugestoesDeTema(m: Materia | undefined, limite = 8): string[] {
  if (!m) return []
  const topicos = topicosPorAcerto(m).map((t) => t.nome)
  const aulas = m.materiais.filter((x) => x.categoria === 'slide').map((x) => semExtensao(x.nome))
  return [...new Set([...topicos, ...aulas])].slice(0, limite)
}
