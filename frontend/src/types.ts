import type { CorMateria } from './data/mock'

export type EventType = 'aula' | 'estudo' | 'revisao' | 'prova'

export interface StudyEvent {
  id: string
  title: string
  /** Sigla da matéria, ex.: "BD" */
  subject: string
  subjectName: string
  materiaId: string
  cor: CorMateria
  type: EventType
  start: Date
  end: Date
  description: string
}

export type PageId =
  | 'inicio'
  | 'calendario'
  | 'materias'
  | 'resumos'
  | 'exercicios'
  | 'desempenho'
  | 'configuracoes'
  | 'ajuda'

export type ViewId = 'dia' | 'semana' | 'mes' | 'ano' | 'agenda'
