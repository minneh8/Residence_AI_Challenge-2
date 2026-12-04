import { addDays, addWeeks, startOfDay, startOfWeek } from 'date-fns'
import type { EventType, StudyEvent } from '../types'

// Dados fictícios do protótipo. As datas são sempre relativas a "agora",
// para que prazos e eventos continuem fazendo sentido em qualquer dia.

export type CorMateria = 'azul' | 'teal' | 'violeta' | 'coral' | 'ambar' | 'rosa'

export type CategoriaMaterial = 'slide' | 'lista' | 'livro'

export interface Material {
  id: string
  nome: string
  categoria: CategoriaMaterial
  /** ISO 8601 */
  publicadoEm: string
}

export interface Prazo {
  id: string
  titulo: string
  tipo: 'prova' | 'lista' | 'trabalho'
  /** ISO 8601 */
  data: string
  entregue?: boolean
}

export interface Topico {
  nome: string
  /** Percentual de acertos (0–100) */
  acertos: number
}

export interface Resumo {
  id: string
  titulo: string
  /** ISO 8601 */
  criadoEm: string
  /** Texto com marcação simples: "## Título" e "- item" */
  conteudo: string
}

export interface Materia {
  id: string
  /** Sigla curta, ex.: "BD" */
  sigla: string
  nome: string
  professor: string
  cor: CorMateria
  topicos: Topico[]
  materiais: Material[]
  prazos: Prazo[]
  resumos: Resumo[]
  /** Último acesso do aluno à matéria (materiais mais novos ganham o selo "Novo"). */
  ultimoAcesso: string
  novosMateriais: number
  ultimaSincronizacao: string
}

export interface Perfil {
  nome: string
  curso: string
  semestre: number
  avatarUrl: string
  canvasConectado: boolean
  ultimaSincronizacao: string
}

// ---------------------------------------------------------------------------
// Datas relativas
// ---------------------------------------------------------------------------

const AGORA = new Date()

/** ISO de "hoje + d dias", no horário h:m. */
function emDias(d: number, h = 23, m = 59): string {
  const x = startOfDay(addDays(AGORA, d))
  x.setHours(h, m, 0, 0)
  return x.toISOString()
}

/** ISO de "agora + h horas". */
const emHoras = (h: number) => new Date(AGORA.getTime() + h * 3_600_000).toISOString()

// ---------------------------------------------------------------------------
// Resumos
// ---------------------------------------------------------------------------

function resumo(
  id: string,
  titulo: string,
  criadoEm: string,
  visao: string,
  conceitos: string[],
  aplicacoes: string[],
  prova: string[],
): Resumo {
  const lista = (itens: string[]) => itens.map((i) => `- ${i}`).join('\n')
  return {
    id,
    titulo,
    criadoEm,
    conteudo: [
      '## Visão Geral da Aula',
      visao,
      '',
      '## Conceitos-Chave',
      lista(conceitos),
      '',
      '## Aplicações',
      lista(aplicacoes),
      '',
      '## O que costuma cair em provas',
      lista(prova),
    ].join('\n'),
  }
}

// ---------------------------------------------------------------------------
// Matérias
// ---------------------------------------------------------------------------

let seq = 0
const mat = (nome: string, categoria: CategoriaMaterial, dias: number): Material => ({
  id: `mat-${++seq}`,
  nome,
  categoria,
  publicadoEm: emDias(dias, 10, 0),
})

export const MATERIAS: Materia[] = [
  {
    id: 'aed',
    sigla: 'AED',
    nome: 'Algoritmos e Estruturas de Dados',
    professor: 'Prof. Paulo Reis',
    cor: 'violeta',
    topicos: [
      { nome: 'Grafos', acertos: 32 },
      { nome: 'Complexidade', acertos: 34 },
      { nome: 'Árvores', acertos: 48 },
      { nome: 'Ordenação', acertos: 55 },
      { nome: 'Listas e pilhas', acertos: 71 },
    ],
    materiais: [
      mat('Aula 01 – Análise de complexidade', 'slide', -40),
      mat('Aula 04 – Árvores binárias de busca', 'slide', -26),
      mat('Aula 07 – Grafos: representação', 'slide', -12),
      mat('Aula 08 – Busca em largura e profundidade', 'slide', -1),
      mat('Lista 3 – Árvores', 'lista', -18),
      mat('Lista 4 – Ordenação', 'lista', -9),
      mat('Lista 5 – Grafos', 'lista', 0),
      mat('Cormen – Algoritmos: Teoria e Prática (cap. 22)', 'livro', -30),
    ],
    prazos: [
      { id: 'aed-p1', titulo: 'Prova 1', tipo: 'prova', data: emDias(-24, 19, 0) },
      { id: 'aed-l4', titulo: 'Lista 4 – Ordenação', tipo: 'lista', data: emDias(-3), entregue: true },
      { id: 'aed-p2', titulo: 'Prova 2', tipo: 'prova', data: emDias(9, 19, 0) },
      { id: 'aed-l5', titulo: 'Lista 5 – Grafos', tipo: 'lista', data: emDias(12) },
    ],
    resumos: [
      resumo(
        'aed-r1',
        'Busca em largura e profundidade',
        emDias(-1, 21, 0),
        'A aula apresentou as duas formas clássicas de percorrer um grafo: a busca em largura (BFS), que visita os vizinhos camada por camada usando uma fila, e a busca em profundidade (DFS), que segue um caminho até o fim antes de voltar, usando uma pilha ou recursão.',
        [
          'BFS usa fila e encontra o menor caminho em grafos sem peso.',
          'DFS usa pilha (ou recursão) e é a base da ordenação topológica.',
          'As duas rodam em O(V + E) com lista de adjacência.',
          'Vértices visitados precisam ser marcados para evitar ciclos infinitos.',
        ],
        ['Rotas em mapas e redes sociais (graus de separação).', 'Detecção de ciclos e componentes conexos.'],
        ['Simular BFS/DFS à mão e escrever a ordem de visita.', 'Justificar a complexidade O(V + E).'],
      ),
      resumo(
        'aed-r2',
        'Grafos: representação',
        emDias(-11, 20, 0),
        'Vimos como guardar um grafo na memória com matriz de adjacência ou lista de adjacência, e quando cada uma compensa.',
        [
          'Matriz de adjacência: consulta de aresta em O(1), mas ocupa O(V²).',
          'Lista de adjacência: ocupa O(V + E), ideal para grafos esparsos.',
          'Grafos dirigidos, não dirigidos e ponderados.',
        ],
        ['Modelar redes de computadores e dependências entre tarefas.'],
        ['Converter entre matriz e lista.', 'Escolher a representação certa para um cenário.'],
      ),
    ],
    ultimoAcesso: emDias(-2, 18, 0),
    novosMateriais: 2,
    ultimaSincronizacao: emHoras(-3),
  },
  {
    id: 'bd',
    sigla: 'BD',
    nome: 'Banco de Dados',
    professor: 'Profa. Marina Lopes',
    cor: 'azul',
    topicos: [
      { nome: 'SQL', acertos: 82 },
      { nome: 'Normalização', acertos: 76 },
      { nome: 'Modelagem ER', acertos: 88 },
      { nome: 'Transações', acertos: 79 },
    ],
    materiais: [
      mat('Aula 01 – Introdução a SGBDs', 'slide', -60),
      mat('Aula 02 – Modelo entidade-relacionamento', 'slide', -55),
      mat('Aula 03 – Modelo relacional', 'slide', -50),
      mat('Aula 04 – Álgebra relacional', 'slide', -45),
      mat('Aula 05 – SQL: consultas básicas', 'slide', -40),
      mat('Aula 06 – SQL: junções', 'slide', -34),
      mat('Aula 07 – Normalização', 'slide', -27),
      mat('Aula 08 – Índices', 'slide', -20),
      mat('Aula 09 – Transações e concorrência', 'slide', -6),
      mat('Lista 1 – Modelagem ER', 'lista', -52),
      mat('Lista 2 – Álgebra relacional', 'lista', -42),
      mat('Lista 3 – SQL', 'lista', -30),
      mat('Lista 4 – Normalização', 'lista', -21),
      mat('Lista 5 – Transações', 'lista', -1),
      mat('Elmasri & Navathe – Sistemas de Banco de Dados', 'livro', -60),
      mat('Silberschatz – Sistema de Banco de Dados (cap. 14)', 'livro', -15),
      mat('Guia rápido de PostgreSQL', 'livro', -8),
    ],
    prazos: [
      { id: 'bd-l4', titulo: 'Lista 4 – Normalização', tipo: 'lista', data: emDias(-10), entregue: true },
      { id: 'bd-p1', titulo: 'Prova 1', tipo: 'prova', data: emDias(5, 10, 0) },
      { id: 'bd-l5', titulo: 'Lista 5 – Transações', tipo: 'lista', data: emDias(15) },
    ],
    resumos: [
      resumo(
        'bd-r1',
        'Transações e concorrência',
        emDias(-5, 20, 30),
        'A aula explicou o que é uma transação e como o banco garante que várias delas rodem ao mesmo tempo sem corromper os dados.',
        [
          'Propriedades ACID: atomicidade, consistência, isolamento e durabilidade.',
          'Níveis de isolamento e as anomalias que cada um evita.',
          'Bloqueio em duas fases (2PL).',
        ],
        ['Sistemas bancários e de reservas, onde duas operações não podem se atropelar.'],
        ['Identificar anomalias em um escalonamento.', 'Dizer se um escalonamento é serializável.'],
      ),
      resumo(
        'bd-r2',
        'Normalização',
        emDias(-26, 19, 0),
        'Estudamos como eliminar redundâncias em tabelas aplicando as formas normais.',
        ['Dependência funcional.', '1FN, 2FN, 3FN e FNBC.', 'Decomposição sem perda.'],
        ['Projetar esquemas que evitam anomalias de inserção e atualização.'],
        ['Normalizar uma tabela até a 3FN, mostrando cada passo.'],
      ),
      resumo(
        'bd-r3',
        'SQL: junções',
        emDias(-33, 19, 0),
        'A aula mostrou como combinar dados de várias tabelas com os diferentes tipos de JOIN.',
        ['INNER JOIN, LEFT JOIN e RIGHT JOIN.', 'Junção natural e produto cartesiano.', 'Subconsultas correlacionadas.'],
        ['Relatórios que cruzam clientes, pedidos e produtos.'],
        ['Escrever a consulta a partir de um enunciado.', 'Prever o resultado de um LEFT JOIN.'],
      ),
    ],
    ultimoAcesso: emDias(-3, 9, 0),
    novosMateriais: 1,
    ultimaSincronizacao: emHoras(-3),
  },
  {
    id: 'es',
    sigla: 'ES',
    nome: 'Engenharia de Software',
    professor: 'Prof. Ricardo Alves',
    cor: 'teal',
    topicos: [
      { nome: 'Requisitos', acertos: 85 },
      { nome: 'UML', acertos: 78 },
      { nome: 'Testes', acertos: 90 },
      { nome: 'Scrum', acertos: 92 },
    ],
    materiais: [
      mat('Aula 01 – Processos de software', 'slide', -48),
      mat('Aula 03 – Engenharia de requisitos', 'slide', -35),
      mat('Aula 05 – Diagramas UML', 'slide', -21),
      mat('Aula 06 – Testes automatizados', 'slide', -7),
      mat('Lista 2 – Casos de uso', 'lista', -28),
      mat('Sommerville – Engenharia de Software', 'livro', -50),
    ],
    prazos: [
      { id: 'es-t1', titulo: 'Entrega 1 do projeto', tipo: 'trabalho', data: emDias(-8), entregue: true },
      { id: 'es-t2', titulo: 'Entrega 2 do projeto', tipo: 'trabalho', data: emDias(14) },
    ],
    resumos: [],
    ultimoAcesso: emDias(-1, 15, 0),
    novosMateriais: 0,
    ultimaSincronizacao: emHoras(-3),
  },
  {
    id: 'cn',
    sigla: 'CN',
    nome: 'Cálculo Numérico',
    professor: 'Profa. Helena Duarte',
    cor: 'coral',
    topicos: [
      { nome: 'Sistemas lineares', acertos: 62 },
      { nome: 'Zeros de funções', acertos: 66 },
      { nome: 'Interpolação', acertos: 70 },
    ],
    materiais: [
      mat('Aula 02 – Método da bisseção', 'slide', -30),
      mat('Aula 04 – Eliminação de Gauss', 'slide', -16),
      mat('Aula 05 – Interpolação de Lagrange', 'slide', -4),
      mat('Lista 3 – Sistemas lineares', 'lista', -5),
      mat('Ruggiero – Cálculo Numérico', 'livro', -40),
    ],
    prazos: [
      { id: 'cn-l3', titulo: 'Lista 3 – Sistemas lineares', tipo: 'lista', data: emDias(2) },
      { id: 'cn-p2', titulo: 'Prova 2', tipo: 'prova', data: emDias(20, 8, 0) },
    ],
    resumos: [
      resumo(
        'cn-r1',
        'Interpolação de Lagrange',
        emDias(-3, 22, 0),
        'A aula mostrou como encontrar um polinômio que passa exatamente por um conjunto de pontos conhecidos.',
        ['Polinômios de Lagrange.', 'Erro de interpolação.', 'Fenômeno de Runge.'],
        ['Estimar valores entre medições de um experimento.'],
        ['Montar o polinômio para 3 pontos.', 'Calcular o valor interpolado.'],
      ),
    ],
    ultimoAcesso: emDias(-6, 11, 0),
    novosMateriais: 0,
    ultimaSincronizacao: emHoras(-3),
  },
  {
    id: 'rc',
    sigla: 'RC',
    nome: 'Redes de Computadores',
    professor: 'Prof. André Martins',
    cor: 'ambar',
    topicos: [
      { nome: 'Roteamento', acertos: 68 },
      { nome: 'Camada de transporte', acertos: 74 },
      { nome: 'Modelo TCP/IP', acertos: 80 },
    ],
    materiais: [
      mat('Aula 01 – Modelo TCP/IP', 'slide', -44),
      mat('Aula 03 – TCP e UDP', 'slide', -25),
      mat('Kurose – Redes de Computadores', 'livro', -45),
    ],
    prazos: [{ id: 'rc-l2', titulo: 'Lista 2 – Transporte', tipo: 'lista', data: emDias(-12), entregue: true }],
    resumos: [],
    ultimoAcesso: emDias(-4, 14, 0),
    novosMateriais: 0,
    ultimaSincronizacao: emHoras(-3),
  },
]

// ---------------------------------------------------------------------------
// Avisos postados pelos professores no Canvas
// ---------------------------------------------------------------------------

export interface AvisoProfessor {
  id: string
  titulo: string
  texto: string
  /** Como aparece no Canvas, ex.: "Prof. Paulo Reis" */
  professor: string
  materiaId: string
  /** ISO 8601 */
  publicadoEm: string
  lido: boolean
}

export const AVISOS_PROFESSOR: AvisoProfessor[] = [
  {
    id: 'ap-aed-sala',
    titulo: 'Prova 2 será no bloco C, sala 204',
    texto:
      'Pessoal, a Prova 2 mudou de sala: será no bloco C, sala 204, no mesmo horário. Tragam documento com foto. O conteúdo vai até busca em grafos (aula 8).',
    professor: 'Prof. Paulo Reis',
    materiaId: 'aed',
    publicadoEm: emHoras(-5),
    lido: false,
  },
  {
    id: 'ap-rc-remota',
    titulo: 'Aula de quinta será remota',
    texto:
      'A aula desta quinta será on-line, pelo link fixado no Canvas. Vamos fazer a atividade prática de roteamento, então deixem o simulador instalado.',
    professor: 'Prof. André Martins',
    materiaId: 'rc',
    publicadoEm: emHoras(-3),
    lido: false,
  },
  {
    id: 'ap-bd-monitoria',
    titulo: 'Monitoria extra de SQL antes da prova',
    texto:
      'Teremos uma monitoria extra de SQL na véspera da Prova 1, das 14h às 16h, no laboratório 3. Tragam as dúvidas da Lista 3.',
    professor: 'Profa. Marina Lopes',
    materiaId: 'bd',
    publicadoEm: emHoras(-20),
    lido: false,
  },
  {
    id: 'ap-es-template',
    titulo: 'Novo template para a Entrega 2',
    texto:
      'Publiquei no Canvas o template atualizado para a Entrega 2 do projeto. Ele inclui a seção de testes automatizados que conversamos em aula.',
    professor: 'Prof. Ricardo Alves',
    materiaId: 'es',
    publicadoEm: emHoras(-30),
    lido: true,
  },
  {
    id: 'ap-cn-notas',
    titulo: 'Notas da Lista 2 publicadas',
    texto: 'As notas da Lista 2 já estão no Canvas. Quem quiser revisar a correção pode passar no meu horário de atendimento, às terças.',
    professor: 'Profa. Helena Duarte',
    materiaId: 'cn',
    publicadoEm: emHoras(-50),
    lido: true,
  },
]

// ---------------------------------------------------------------------------
// Desempenho: histórico de 16 semanas
// ---------------------------------------------------------------------------

export interface PontoSemanal {
  /** Início da semana (domingo), "yyyy-MM-dd" */
  semana: string
  materiaId: string
  /** Média de acertos nos exercícios do Glaux (0–100) */
  acertosGlaux: number
}

export interface Avaliacao {
  id: string
  materiaId: string
  /** "P1", "Lista 2"... */
  nome: string
  /** ISO 8601 */
  data: string
  /** 0–10 */
  nota: number
}

export interface HorasEstudo {
  semana: string
  horas: number
}

export const SEMANAS_HISTORICO = 16

/** Inícios de semana do histórico, do mais antigo para a semana atual. */
export const SEMANAS: string[] = Array.from({ length: SEMANAS_HISTORICO }, (_, i) => {
  const d = startOfWeek(addWeeks(AGORA, i - (SEMANAS_HISTORICO - 1)), { weekStartsOn: 0 })
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
})

/** Variação pequena e determinística (mesmo valor a cada recarga). */
const ruido = (i: number, semente: number, amplitude: number) => Math.sin(i * 12.9898 + semente * 78.233) * amplitude

const limitar = (v: number) => Math.max(0, Math.min(100, Math.round(v)))

/**
 * A "história" de cada matéria, semana a semana (i = 0 é a mais antiga):
 * - AED: difícil, abaixo de 50% o tempo todo;
 * - BD: Glaux alto (~82%), mas notas baixas com o professor;
 * - ES: estável e boa;
 * - CN: melhorando de forma consistente;
 * - RC: ia bem e começou a cair nas últimas semanas.
 */
const CURVAS: Record<string, (i: number) => number> = {
  aed: (i) => 38 + i * 0.5 + ruido(i, 1, 3),
  bd: (i) => 82 + ruido(i, 2, 2),
  es: (i) => 87 + ruido(i, 3, 2),
  cn: (i) => 48 + i * 1.6 + ruido(i, 4, 0.5),
  rc: (i) => (i <= 9 ? 80 + ruido(i, 5, 1) : 80 - (i - 9) * 3),
}

export const PONTOS_SEMANAIS: PontoSemanal[] = SEMANAS.flatMap((semana, i) =>
  Object.entries(CURVAS).map(([materiaId, curva]) => ({ semana, materiaId, acertosGlaux: limitar(curva(i)) })),
)

const av = (materiaId: string, nome: string, diasAtras: number, nota: number): Avaliacao => ({
  id: `${materiaId}-${nome.toLowerCase().replace(/\s+/g, '-')}`,
  materiaId,
  nome,
  data: emDias(-diasAtras, 19, 0),
  nota,
})

/** Notas do Canvas. As datas batem com os prazos já encerrados de cada matéria. */
export const AVALIACOES: Avaliacao[] = [
  av('aed', 'Lista 1', 100, 5.5),
  av('aed', 'Lista 2', 80, 5.0),
  av('aed', 'P1', 24, 4.0),
  av('aed', 'Lista 4', 3, 4.0),
  av('bd', 'Lista 1', 95, 6.0),
  av('bd', 'Lista 2', 60, 5.5),
  av('bd', 'Lista 4', 10, 5.0),
  av('es', 'Quiz de requisitos', 70, 8.5),
  av('es', 'Quiz de UML', 40, 8.0),
  av('es', 'Entrega 1', 8, 9.0),
  av('cn', 'Lista 1', 90, 5.0),
  av('cn', 'P1', 45, 6.0),
  av('cn', 'Lista 2', 12, 7.2),
  av('rc', 'Lista 1', 85, 7.5),
  av('rc', 'P1', 50, 7.0),
  av('rc', 'Lista 2', 12, 6.0),
]

const HORAS = [9, 10, 8, 12, 11, 13, 9, 10, 14, 12, 11, 15, 12, 14, 13, 11]

export const HORAS_ESTUDO: HorasEstudo[] = SEMANAS.map((semana, i) => ({ semana, horas: HORAS[i] }))

// ---------------------------------------------------------------------------
// Panorama: pesos das avaliações, avaliações futuras e horas por dia
// ---------------------------------------------------------------------------

/** Pesos do semestre: P1 35%, P2 35% e listas (divididas igualmente) 30%. */
export const PESOS = { p1: 0.35, p2: 0.35, listas: 0.3 } as const

export interface ItemPlano {
  /** Mesmo id da `Avaliacao` quando já tem nota */
  id: string
  materiaId: string
  nome: string
  grupo: 'p1' | 'p2' | 'listas'
  /** ISO 8601 */
  data: string
  /** Tópicos cobrados (para o "nível de preparo") */
  topicos: string[]
}

const it = (materiaId: string, nome: string, grupo: ItemPlano['grupo'], dias: number, topicos: string[] = [], h = 19): ItemPlano => ({
  id: `${materiaId}-${nome.toLowerCase().replace(/\s+/g, '-')}`,
  materiaId,
  nome,
  grupo,
  data: emDias(dias, h, 0),
  topicos,
})

/**
 * Plano de avaliação de cada matéria. Itens no passado têm nota em AVALIACOES
 * (mesmo id); os futuros batem com os prazos das matérias.
 */
export const PLANO_AVALIACOES: ItemPlano[] = [
  it('aed', 'Lista 1', 'listas', -100),
  it('aed', 'Lista 2', 'listas', -80),
  it('aed', 'P1', 'p1', -24),
  it('aed', 'Lista 4', 'listas', -3),
  it('aed', 'P2', 'p2', 9, ['Grafos', 'Árvores', 'Complexidade']),
  it('aed', 'Lista 5', 'listas', 12, ['Grafos'], 23),
  it('bd', 'Lista 1', 'listas', -95),
  it('bd', 'Lista 2', 'listas', -60),
  it('bd', 'Lista 4', 'listas', -10),
  it('bd', 'P1', 'p1', 5, ['SQL', 'Normalização', 'Transações'], 10),
  it('bd', 'Lista 5', 'listas', 15, ['Transações'], 23),
  it('bd', 'P2', 'p2', 40, ['SQL', 'Modelagem ER']),
  it('es', 'Quiz de requisitos', 'listas', -70),
  it('es', 'Quiz de UML', 'listas', -40),
  it('es', 'Entrega 1', 'p1', -8),
  it('es', 'Entrega 2', 'p2', 14, ['Testes', 'UML'], 23),
  it('cn', 'Lista 1', 'listas', -90),
  it('cn', 'P1', 'p1', -45),
  it('cn', 'Lista 2', 'listas', -12),
  it('cn', 'Lista 3', 'listas', 2, ['Sistemas lineares'], 23),
  it('cn', 'P2', 'p2', 20, ['Zeros de funções', 'Interpolação'], 8),
  it('rc', 'Lista 1', 'listas', -85),
  it('rc', 'P1', 'p1', -50),
  it('rc', 'Lista 2', 'listas', -12),
  it('rc', 'P2', 'p2', 25, ['Roteamento', 'Camada de transporte']),
]

export interface HorasDia {
  /** "yyyy-MM-dd" */
  dia: string
  materiaId: string
  horas: number
}

export const DIAS_HISTORICO = 84 // 12 semanas

/** Média de horas por dia da semana (dom → sáb): terças e quintas são os dias fortes. */
const HORAS_POR_DIA_SEMANA = [0.6, 1.6, 2.9, 1.3, 3.2, 1.1, 0.4]

/**
 * Como o tempo se divide entre as matérias: muito em ES (que já está tranquila)
 * e pouco em AED (que está em risco).
 */
const PARTE_DO_TEMPO: Record<string, number> = { es: 0.37, bd: 0.2, rc: 0.17, cn: 0.16, aed: 0.1 }

const diaIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const HORAS_DIARIAS: HorasDia[] = Array.from({ length: DIAS_HISTORICO }, (_, i) => {
  const dias = DIAS_HISTORICO - 1 - i // 83 dias atrás … hoje
  const d = startOfDay(addDays(AGORA, -dias))
  const base = HORAS_POR_DIA_SEMANA[d.getDay()]
  // Folgas: alguns dias sem estudo. O 6º dia atrás é folga, para a sequência atual ser de 5 dias.
  const folga = dias === 5 || (dias > 5 && Math.sin(i * 7.31) > 0.72)
  const total = folga ? 0 : Math.max(0.3, base + ruido(i, 9, 0.6))
  return Object.entries(PARTE_DO_TEMPO).map(([materiaId, parte]) => ({
    dia: diaIso(d),
    materiaId,
    horas: Math.round(total * parte * 100) / 100,
  }))
}).flat()

export const PERFIL: Perfil = {
  nome: 'Caio Peccinato',
  curso: 'Ciência da Computação',
  semestre: 4,
  avatarUrl: '',
  canvasConectado: true,
  ultimaSincronizacao: emHoras(-3),
}

// ---------------------------------------------------------------------------
// Eventos do calendário
// ---------------------------------------------------------------------------

/** Aulas semanais de cada matéria: dia da semana (0 = domingo) e hora de início. */
const GRADE: Record<string, { dia: number; hora: number }[]> = {
  aed: [{ dia: 1, hora: 19 }, { dia: 3, hora: 19 }],
  bd: [{ dia: 2, hora: 8 }, { dia: 4, hora: 8 }],
  es: [{ dia: 2, hora: 19 }],
  cn: [{ dia: 1, hora: 8 }, { dia: 5, hora: 8 }],
  rc: [{ dia: 4, hora: 19 }],
}

/** Blocos de estudo planejados pelo Glaux: matéria, dia, hora e duração. */
const ESTUDOS: { materiaId: string; dia: number; hora: number; dur: number }[] = [
  { materiaId: 'aed', dia: 2, hora: 14, dur: 2 },
  { materiaId: 'bd', dia: 3, hora: 14, dur: 1.5 },
  { materiaId: 'cn', dia: 4, hora: 15, dur: 1 },
  { materiaId: 'aed', dia: 6, hora: 10, dur: 2 },
  { materiaId: 'es', dia: 5, hora: 16, dur: 1 },
]

const DESCRICOES: Record<EventType, (m: Materia) => string> = {
  aula: (m) => `Aula presencial de ${m.nome} com ${m.professor}.`,
  estudo: (m) => `Bloco de estudo sugerido pelo Glaux para ${m.nome}, focado nos tópicos com menos acertos.`,
  revisao: (m) => `Revisão de véspera de ${m.nome}: releia os resumos e refaça as questões que você errou.`,
  prova: (m) => `Avaliação de ${m.nome}. Chegue com antecedência e leve documento com foto.`,
}

function horario(base: Date, dia: number, hora: number): Date {
  const d = addDays(base, dia)
  d.setHours(Math.floor(hora), Math.round((hora % 1) * 60), 0, 0)
  return d
}

export function buildEventos(): StudyEvent[] {
  const eventos: StudyEvent[] = []
  const porId = new Map(MATERIAS.map((m) => [m.id, m]))

  const add = (m: Materia, type: EventType, title: string, start: Date, horas: number, key: string) =>
    eventos.push({
      id: `${m.id}-${type}-${key}`,
      title,
      subject: m.sigla,
      subjectName: m.nome,
      materiaId: m.id,
      cor: m.cor,
      type,
      start,
      end: new Date(start.getTime() + horas * 3_600_000),
      description: DESCRICOES[type](m),
    })

  const inicioSemana = startOfWeek(AGORA, { weekStartsOn: 0 })

  // Aulas e estudos: da semana passada até daqui a 3 semanas.
  for (let w = -1; w <= 3; w++) {
    const base = addWeeks(inicioSemana, w)
    for (const m of MATERIAS) {
      for (const a of GRADE[m.id] ?? []) {
        add(m, 'aula', `Aula de ${m.nome}`, horario(base, a.dia, a.hora), 2, `${w}-${a.dia}`)
      }
    }
    for (const e of ESTUDOS) {
      const m = porId.get(e.materiaId)!
      add(m, 'estudo', `Estudo: ${m.topicos[0]?.nome ?? m.nome}`, horario(base, e.dia, e.hora), e.dur, `${w}-${e.dia}`)
    }
  }

  // Provas vêm dos prazos; a revisão fica na véspera, à tarde.
  for (const m of MATERIAS) {
    for (const p of m.prazos.filter((x) => x.tipo === 'prova')) {
      const inicio = new Date(p.data)
      add(m, 'prova', `${p.titulo} de ${m.nome}`, inicio, 2, p.id)
      add(m, 'revisao', `Revisão para a ${p.titulo}`, horario(startOfDay(inicio), -1, 16), 1.5, p.id)
    }
  }

  return eventos.sort((a, b) => a.start.getTime() - b.start.getTime())
}
