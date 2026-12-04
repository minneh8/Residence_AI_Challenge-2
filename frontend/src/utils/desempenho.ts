import type { Avaliacao, HorasEstudo, Materia, PontoSemanal } from '../data/mock'
import { diasAte, prazosPendentes, topicosPorAcerto } from '../lib/materias'
import { fmtPt } from '../lib/time'

// Cálculos da tela Desempenho. Tudo em escala 0–10:
// notas do professor já são 0–10; acertos do Glaux (0–100%) são divididos por 10.

export type Periodo = '4s' | '3m' | 'semestre'

export const PERIODOS: { id: Periodo; label: string }[] = [
  { id: '4s', label: '4 semanas' },
  { id: '3m', label: '3 meses' },
  { id: 'semestre', label: 'Semestre' },
]

/** Quantas semanas cada período cobre. */
const SEMANAS_POR_PERIODO: Record<Periodo, number> = { '4s': 4, '3m': 13, semestre: 16 }

/** Média de aprovação. */
export const MEDIA_APROVACAO = 6

export type Dificuldade = 'dificil' | 'atencao' | 'tranquila'

export const DIFICULDADE_INFO: Record<Dificuldade, { label: string; tone: 'vermelho' | 'ambar' | 'verde' }> = {
  dificil: { label: 'Difícil', tone: 'vermelho' },
  atencao: { label: 'Atenção', tone: 'ambar' },
  tranquila: { label: 'Tranquila', tone: 'verde' },
}

/** Difícil (< 6), Atenção (6–7), Tranquila (≥ 7). */
export const dificuldade = (media: number): Dificuldade => (media < 6 ? 'dificil' : media < 7 ? 'atencao' : 'tranquila')

// ---------------------------------------------------------------------------
// Tipos do resultado
// ---------------------------------------------------------------------------

export interface PontoEvolucao {
  semana: string
  /** "12 out" */
  rotulo: string
  /** 0–10, ou null se não houver exercícios nessa semana */
  glaux: number | null
  /** Valor original (0–100), para o tooltip */
  glauxPct: number | null
  /** 0–10, só nas semanas com nota */
  professor: number | null
  /** true quando `professor` é a média acumulada de várias matérias */
  professorEhMedia: boolean
  /** Nomes das avaliações da semana, ex.: "P1 (AED)" */
  avaliacoes: string[]
}

export interface Variacao {
  valor: number
  /** Texto pronto, ex.: "0,5" ou "9 p.p." */
  texto: string
}

export interface Resumo {
  mediaProfessor: { valor: number | null; variacao: Variacao | null }
  acertosGlaux: { valor: number | null; variacao: Variacao | null }
  /** Matéria mais difícil (ou o tópico mais difícil, quando há filtro de matéria). */
  maisDificil: { rotulo: string; nome: string; detalhe: string } | null
  estudoSemana: { valor: number; variacao: Variacao | null }
}

export interface LinhaRanking {
  materia: Materia
  /** 0–10 */
  glaux: number | null
  professor: number | null
  media: number
  dificuldade: Dificuldade
  /** Diferença da média contra o período anterior (null se não houver base). */
  tendencia: number | null
}

export interface TopicoRevisar {
  nome: string
  acertos: number
  materia: Materia
}

export interface Insight {
  id: string
  tipo: 'prova-proxima' | 'glaux-alto-professor-baixo' | 'queda' | 'melhora'
  texto: string
  materia: Materia
}

export interface Desempenho {
  serieEvolucao: PontoEvolucao[]
  subtitulo: string
  resumo: Resumo
  rankingMaterias: LinhaRanking[]
  topicosRevisar: TopicoRevisar[]
  insights: Insight[]
}

export interface DadosDesempenho {
  materias: Materia[]
  semanas: string[]
  pontos: PontoSemanal[]
  avaliacoes: Avaliacao[]
  horas: HorasEstudo[]
}

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

const media = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)
const arred1 = (n: number) => Math.round(n * 10) / 10
const ultimo = <T,>(xs: T[]): T | undefined => xs[xs.length - 1]

/** "6,8" */
export const fmtNota = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const dataSemana = (semana: string) => {
  const [a, m, d] = semana.split('-').map(Number)
  return new Date(a, m - 1, d)
}

/** Semana (início, "yyyy-MM-dd") em que uma data cai. */
function semanaDe(iso: string, semanas: string[]) {
  const t = new Date(iso).getTime()
  let achada: string | undefined
  for (const s of semanas) if (dataSemana(s).getTime() <= t) achada = s
  return achada
}

const variacao = (atual: number | null, anterior: number | null, sufixo = ''): Variacao | null => {
  if (atual === null || anterior === null) return null
  const v = arred1(atual - anterior)
  const abs = Math.abs(v)
  return { valor: v, texto: sufixo ? `${Math.round(abs)}${sufixo}` : fmtNota(abs) }
}

// ---------------------------------------------------------------------------
// Cálculo principal
// ---------------------------------------------------------------------------

export function calcularDesempenho(
  dados: DadosDesempenho,
  filtro: { materiaId?: string; periodo: Periodo },
  agora: Date = new Date(),
): Desempenho {
  const materias = filtro.materiaId ? dados.materias.filter((m) => m.id === filtro.materiaId) : dados.materias
  const ids = new Set(materias.map((m) => m.id))

  const n = SEMANAS_POR_PERIODO[filtro.periodo]
  const semanasPeriodo = dados.semanas.slice(-n)
  const semanasAnteriores = dados.semanas.slice(-2 * n, -n)

  const pontos = dados.pontos.filter((p) => ids.has(p.materiaId))
  const avaliacoes = dados.avaliacoes.filter((a) => ids.has(a.materiaId))

  // Glaux: média de acertos (0–100) por matéria num conjunto de semanas.
  const glauxPct = (semanas: string[], materiaId?: string) => {
    const set = new Set(semanas)
    return media(pontos.filter((p) => set.has(p.semana) && (!materiaId || p.materiaId === materiaId)).map((p) => p.acertosGlaux))
  }
  // Professor: média das notas (0–10) cujas datas caem nessas semanas.
  const notasEm = (semanas: string[], materiaId?: string) => {
    const set = new Set(semanas)
    return avaliacoes.filter((a) => {
      const s = semanaDe(a.data, dados.semanas)
      return s !== undefined && set.has(s) && (!materiaId || a.materiaId === materiaId)
    })
  }
  const notaMedia = (semanas: string[], materiaId?: string) => media(notasEm(semanas, materiaId).map((a) => a.nota))
  const siglaDe = new Map(dados.materias.map((m) => [m.id, m.sigla]))

  // --- Evolução ----------------------------------------------------------
  // Uma matéria: a nota da semana. Várias: a média acumulada de todas as notas
  // até aquela semana (notas avulsas de matérias diferentes não formam uma tendência).
  const variasMaterias = materias.length > 1
  const serieEvolucao: PontoEvolucao[] = semanasPeriodo.map((semana) => {
    const pct = glauxPct([semana])
    const notas = notasEm([semana])
    const ateAqui = dados.semanas.slice(0, dados.semanas.indexOf(semana) + 1)
    const prof = notas.length === 0 ? null : variasMaterias ? notaMedia(ateAqui) : media(notas.map((a) => a.nota))
    return {
      semana,
      rotulo: fmtPt(dataSemana(semana), 'd MMM').replace('.', ''),
      glaux: pct === null ? null : arred1(pct / 10),
      glauxPct: pct === null ? null : Math.round(pct),
      professor: prof === null ? null : arred1(prof),
      professorEhMedia: variasMaterias,
      avaliacoes: notas.map((a) => (variasMaterias ? `${a.nome} (${siglaDe.get(a.materiaId)})` : a.nome)),
    }
  })

  // --- Resumo ------------------------------------------------------------
  const profAtual = notaMedia(semanasPeriodo)
  const profAnterior = semanasAnteriores.length ? notaMedia(semanasAnteriores) : null
  const glauxAtual = glauxPct(semanasPeriodo)
  const glauxAnterior = semanasAnteriores.length ? glauxPct(semanasAnteriores) : null

  const horasAtual = ultimo(dados.horas)?.horas ?? 0
  const horasAnterior = dados.horas[dados.horas.length - 2]?.horas ?? null

  // --- Ranking -----------------------------------------------------------
  const rankingMaterias: LinhaRanking[] = materias
    .map((m) => {
      const g = glauxPct(semanasPeriodo, m.id)
      const p = notaMedia(semanasPeriodo, m.id)
      const glaux = g === null ? null : arred1(g / 10)
      const professor = p === null ? null : arred1(p)
      const med = media([glaux, professor].filter((x): x is number => x !== null)) ?? 0

      const gAnt = semanasAnteriores.length ? glauxPct(semanasAnteriores, m.id) : null
      const pAnt = semanasAnteriores.length ? notaMedia(semanasAnteriores, m.id) : null
      const medAnt = media([gAnt === null ? null : gAnt / 10, pAnt].filter((x): x is number => x !== null))

      return {
        materia: m,
        glaux,
        professor,
        media: arred1(med),
        dificuldade: dificuldade(med),
        tendencia: medAnt === null ? null : arred1(med - medAnt),
      }
    })
    // Sem nota e sem exercícios no período, a matéria fica fora (média 0 seria enganosa).
    .filter((l) => l.glaux !== null || l.professor !== null)
    .sort((a, b) => a.media - b.media)

  // --- Tópicos -----------------------------------------------------------
  const topicosRevisar: TopicoRevisar[] = materias
    .flatMap((m) => m.topicos.map((t) => ({ nome: t.nome, acertos: t.acertos, materia: m })))
    .sort((a, b) => a.acertos - b.acertos)
    .slice(0, 5)

  let maisDificil: Resumo['maisDificil'] = null
  if (filtro.materiaId && materias[0]) {
    const pior = topicosPorAcerto(materias[0])[0]
    if (pior) maisDificil = { rotulo: 'Tópico mais difícil', nome: pior.nome, detalhe: `${pior.acertos}% de acertos` }
  } else if (rankingMaterias[0]) {
    const r = rankingMaterias[0]
    maisDificil = { rotulo: 'Matéria mais difícil', nome: r.materia.nome, detalhe: `média ${fmtNota(r.media)}` }
  }

  return {
    serieEvolucao,
    subtitulo: gerarSubtitulo(serieEvolucao),
    resumo: {
      mediaProfessor: { valor: profAtual === null ? null : arred1(profAtual), variacao: variacao(profAtual, profAnterior) },
      acertosGlaux: {
        valor: glauxAtual === null ? null : Math.round(glauxAtual),
        variacao: variacao(glauxAtual, glauxAnterior, ' p.p.'),
      },
      maisDificil,
      estudoSemana: { valor: horasAtual, variacao: variacao(horasAtual, horasAnterior, ' h') },
    },
    rankingMaterias,
    topicosRevisar,
    insights: gerarInsights({ materias, semanas: dados.semanas, pontos, avaliacoes }, agora),
  }
}

/** "Você melhorou 1,2 ponto com o professor desde outubro". */
function gerarSubtitulo(serie: PontoEvolucao[]): string {
  const comNota = serie.filter((p) => p.professor !== null)
  if (comNota.length >= 2) {
    const primeiro = comNota[0]
    const delta = arred1(ultimo(comNota)!.professor! - primeiro.professor!)
    const desde = fmtPt(dataSemana(primeiro.semana), 'MMMM')
    const oQue = primeiro.professorEhMedia ? 'Sua média com o professor' : 'Suas notas com o professor'
    if (Math.abs(delta) < 0.3) return `${oQue} ${primeiro.professorEhMedia ? 'está estável' : 'estão estáveis'} desde ${desde}`
    const pontos = `${fmtNota(Math.abs(delta))} ${Math.abs(delta) === 1 ? 'ponto' : 'pontos'}`
    if (delta > 0) return `Você melhorou ${pontos} com o professor desde ${desde}`
    return `${oQue} ${primeiro.professorEhMedia ? 'caiu' : 'caíram'} ${pontos} desde ${desde}`
  }

  const comGlaux = serie.filter((p) => p.glaux !== null)
  if (comGlaux.length >= 2) {
    const delta = arred1(ultimo(comGlaux)!.glaux! - comGlaux[0].glaux!)
    if (Math.abs(delta) < 0.3) return 'Seus acertos no Glaux estão estáveis neste período'
    return delta > 0
      ? `Seus acertos no Glaux subiram ${fmtNota(delta)} ponto${delta === 1 ? '' : 's'} neste período`
      : `Seus acertos no Glaux caíram ${fmtNota(-delta)} ponto${delta === -1 ? '' : 's'} neste período`
  }
  return 'Acompanhe aqui como você está indo'
}

// ---------------------------------------------------------------------------
// Insights
// ---------------------------------------------------------------------------

const MAX_INSIGHTS = 3
/** Diferença mínima (em pontos) entre Glaux e professor para o insight. */
const DIFERENCA_GLAUX_PROFESSOR = 2
/** Queda mínima (em pontos) entre os últimos 4 semanas e as 4 anteriores. */
const QUEDA_MINIMA = 1
/** Janela de "prova próxima", em dias. */
const DIAS_PROVA_PROXIMA = 10
/** Abaixo disso, o tópico é considerado difícil. */
const TOPICO_DIFICIL = 60

/**
 * Até 3 observações a partir dos dados, na ordem de utilidade:
 * prova próxima com tópico difícil → Glaux alto e professor baixo → queda → melhora.
 * Usa sempre as últimas semanas (independe do período escolhido).
 */
export function gerarInsights(
  dados: Pick<DadosDesempenho, 'materias' | 'semanas' | 'pontos' | 'avaliacoes'>,
  agora: Date = new Date(),
): Insight[] {
  const porTipo: Record<Insight['tipo'], Insight[]> = {
    'prova-proxima': [],
    'glaux-alto-professor-baixo': [],
    queda: [],
    melhora: [],
  }

  for (const m of dados.materias) {
    const serie = dados.semanas.map((s) => dados.pontos.find((p) => p.semana === s && p.materiaId === m.id)?.acertosGlaux ?? null)
    const valores = serie.filter((v): v is number => v !== null)
    const notas = dados.avaliacoes.filter((a) => a.materiaId === m.id).sort((a, b) => a.data.localeCompare(b.data))

    // Prova próxima e tópico difícil.
    const prova = prazosPendentes(m, agora).find((p) => p.tipo === 'prova')
    const pior = topicosPorAcerto(m)[0]
    if (prova && pior && pior.acertos < TOPICO_DIFICIL) {
      const dias = diasAte(prova.data, agora)
      if (dias <= DIAS_PROVA_PROXIMA) {
        porTipo['prova-proxima'].push({
          id: `prova-${prova.id}`,
          tipo: 'prova-proxima',
          materia: m,
          texto: `${prova.titulo} de ${m.nome} em ${dias} ${dias === 1 ? 'dia' : 'dias'} e ${pior.nome} está em ${pior.acertos}%. Vale reforçar esse tópico agora.`,
        })
      }
    }

    // Glaux alto e professor baixo.
    const glauxRecente = media(valores.slice(-4))
    const ultimaNota = ultimo(notas)
    if (glauxRecente !== null && ultimaNota && glauxRecente / 10 - ultimaNota.nota >= DIFERENCA_GLAUX_PROFESSOR) {
      porTipo['glaux-alto-professor-baixo'].push({
        id: `gap-${m.id}`,
        tipo: 'glaux-alto-professor-baixo',
        materia: m,
        texto: `Em ${m.nome} você acerta ${Math.round(glauxRecente)}% no Glaux, mas tirou ${fmtNota(ultimaNota.nota)} na ${ultimaNota.nome}. Vale treinar com questões mais difíceis.`,
      })
    }

    // Queda: últimas 4 semanas contra as 4 anteriores.
    const ultimas = media(valores.slice(-4))
    const anteriores = media(valores.slice(-8, -4))
    if (ultimas !== null && anteriores !== null && (anteriores - ultimas) / 10 >= QUEDA_MINIMA) {
      porTipo.queda.push({
        id: `queda-${m.id}`,
        tipo: 'queda',
        materia: m,
        texto: `Seus acertos em ${m.nome} caíram ${fmtNota((anteriores - ultimas) / 10)} ponto${(anteriores - ultimas) / 10 >= 2 ? 's' : ''} este mês.`,
      })
    }

    // Melhora consistente: 3 semanas seguidas subindo.
    const ult4 = valores.slice(-4)
    if (ult4.length === 4 && ult4[1] > ult4[0] && ult4[2] > ult4[1] && ult4[3] > ult4[2]) {
      porTipo.melhora.push({
        id: `melhora-${m.id}`,
        tipo: 'melhora',
        materia: m,
        texto: `${m.nome} está em alta há 3 semanas. Continue assim!`,
      })
    }
  }

  // Um de cada tipo primeiro (variedade); depois completa com o que sobrar.
  const ordem: Insight['tipo'][] = ['prova-proxima', 'glaux-alto-professor-baixo', 'queda', 'melhora']
  const primeiros = ordem.flatMap((t) => porTipo[t].slice(0, 1))
  const resto = ordem.flatMap((t) => porTipo[t].slice(1))
  return [...primeiros, ...resto].slice(0, MAX_INSIGHTS)
}
