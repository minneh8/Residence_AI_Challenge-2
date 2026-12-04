import { normalizar } from '../lib/materias'

/** Temas das ilustrações decorativas de cada matéria (ver components/ui/MateriaArt). */
export type TemaMateria = 'calculo' | 'algoritmos' | 'banco' | 'software' | 'redes' | 'estatistica' | 'ia' | 'padrao'

/**
 * Palavras-chave (já sem acento e em minúsculas) e siglas de cada tema.
 * A ordem importa: o primeiro tema que casar vence. "Redes neurais" é IA, não Redes.
 */
const REGRAS: { tema: Exclude<TemaMateria, 'padrao'>; palavras: string[]; siglas: string[] }[] = [
  { tema: 'ia', palavras: ['inteligencia artificial', 'machine learning', 'aprendizado de maquina', 'redes neurais'], siglas: ['IA', 'ML', 'AM'] },
  { tema: 'estatistica', palavras: ['estatistica', 'probabilidade'], siglas: ['EST', 'PE', 'PROB'] },
  { tema: 'banco', palavras: ['banco de dados', 'sql'], siglas: ['BD', 'BDD', 'SQL'] },
  { tema: 'software', palavras: ['engenharia de software'], siglas: ['ES', 'ESW'] },
  { tema: 'algoritmos', palavras: ['algoritmo', 'estruturas de dados', 'estrutura de dados'], siglas: ['AED', 'ED', 'ALG'] },
  { tema: 'calculo', palavras: ['calculo', 'numerico', 'matematica', 'sistemas lineares'], siglas: ['CN', 'CALC', 'MAT', 'AL'] },
  { tema: 'redes', palavras: ['redes', 'computadores'], siglas: ['RC', 'REDES'] },
]

/** Tema da ilustração: palavra-chave no nome; se nada casar, a sigla; senão, "padrao". */
export function temaDaMateria(materia: { nome: string; sigla?: string }): TemaMateria {
  const nome = normalizar(materia.nome)
  const porNome = REGRAS.find((r) => r.palavras.some((p) => nome.includes(p)))
  if (porNome) return porNome.tema
  const sigla = materia.sigla?.trim().toUpperCase()
  const porSigla = sigla ? REGRAS.find((r) => r.siglas.includes(sigla)) : undefined
  return porSigla?.tema ?? 'padrao'
}
