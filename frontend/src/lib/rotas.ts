// Links para os fluxos de Exercícios e Resumos, já com matéria e tópico preenchidos.

const consulta = (params: Record<string, string | undefined>) => {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v) q.set(k, v)
  const s = q.toString()
  return s ? `?${s}` : ''
}

/** Tela Exercícios com a matéria (e o tópico) escolhidos. */
export const rotaExercicios = (materiaId?: string, topico?: string) => `/exercicios${consulta({ materia: materiaId, topico })}`

/** Tela Resumos filtrada pela matéria; `gerar` já abre o modal "Gerar resumo" com o tema. */
export const rotaResumos = (materiaId?: string, opcoes: { gerar?: boolean; tema?: string } = {}) =>
  `/resumos${consulta({ materia: materiaId, gerar: opcoes.gerar ? '1' : undefined, tema: opcoes.tema })}`
