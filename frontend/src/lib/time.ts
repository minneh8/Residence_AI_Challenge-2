import { differenceInMinutes, endOfWeek, format, isSameWeek, startOfWeek } from 'date-fns'
import { ptBR } from 'date-fns/locale'

/** Grade do calendário: das 7h às 23h. */
export const START_HOUR = 7
export const END_HOUR = 23
/** Altura de uma hora na grade, em px. */
export const HOUR_HEIGHT = 64

const SEMANA = { weekStartsOn: 0 as const }

export const capitalize = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/** `format` do date-fns já em português. */
export const fmtPt = (d: Date, fmt: string) => format(d, fmt, { locale: ptBR })

export const fmtTime = (d: Date) => format(d, 'HH:mm')

/** "08:00 – 10:00" */
export const fmtRange = (start: Date, end: Date) => `${fmtTime(start)} – ${fmtTime(end)}`

export const pluralAtividades = (n: number) => `${n} ${n === 1 ? 'atividade' : 'atividades'}`

export const weekStart = (d: Date) => startOfWeek(d, SEMANA)
export const weekEnd = (d: Date) => endOfWeek(d, SEMANA)
export const sameWeek = (a: Date, b: Date) => isSameWeek(a, b, SEMANA)

/** Posição vertical (px) de um horário na grade. */
export const timeToPx = (d: Date) => (d.getHours() + d.getMinutes() / 60 - START_HOUR) * HOUR_HEIGHT

export const durationHours = (start: Date, end: Date) => (end.getTime() - start.getTime()) / 3_600_000

export function saudacao(agora: Date) {
  const h = agora.getHours()
  if (h < 12) return 'Bom dia'
  if (h < 18) return 'Boa tarde'
  return 'Boa noite'
}

/** "agora mesmo", "há 5 min", "há 3 h", "há 2 dias". */
export function tempoRelativo(iso: string, agora: Date) {
  const min = differenceInMinutes(agora, new Date(iso))
  if (min < 1) return 'agora mesmo'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.floor(h / 24)
  return `há ${d} ${d === 1 ? 'dia' : 'dias'}`
}

/** "agora", "em 25 min", "em 2 h", "em 1 h 30 min". */
export function tempoAte(d: Date, agora: Date) {
  const min = differenceInMinutes(d, agora)
  if (min <= 0) return 'agora'
  if (min < 60) return `em ${min} min`
  const h = Math.floor(min / 60)
  const resto = min % 60
  return resto ? `em ${h} h ${resto} min` : `em ${h} h`
}
