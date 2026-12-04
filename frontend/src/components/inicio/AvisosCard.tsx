import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Bot, CalendarClock, CheckCircle2, ChevronDown, ChevronUp, Clock, Leaf, Megaphone, X } from 'lucide-react'
import type { AvisoProfessor, Materia } from '../../data/mock'
import type { StudyEvent } from '../../types'
import { MAX_AVISOS, ehDoGlaux, listarAvisos, type AcaoAviso, type Aviso } from '../../lib/avisos'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { useMotionPresets } from '../../lib/motion'
import { useAvisosDispensados } from '../../hooks/useAvisosDispensados'
import { useAvisosLidos } from '../../hooks/useAvisosLidos'
import { Segmented, type SegmentedOption } from '../ui/Segmented'
import { cardSolido, linkDiscreto } from '../ui/estilos'
import { useToast } from '../Toast'

type Filtro = 'todos' | 'glaux' | 'professores'

interface Props {
  eventos: StudyEvent[]
  materias: Materia[]
  avisosProfessor: AvisoProfessor[]
  agora: Date
}

export function AvisosCard({ eventos, materias, avisosProfessor, agora }: Props) {
  const navigate = useNavigate()
  const toast = useToast()
  const { dispensados, dispensar } = useAvisosDispensados()
  const { lidos, marcarLido } = useAvisosLidos()
  const { staggerList, collapse } = useMotionPresets()
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [verTodos, setVerTodos] = useState(false)

  const materiaPorId = useMemo(() => new Map(materias.map((m) => [m.id, m])), [materias])
  const todos = useMemo(
    () => listarAvisos(eventos, materias, avisosProfessor, agora).filter((a) => !dispensados.has(a.id)),
    [eventos, materias, avisosProfessor, agora, dispensados],
  )
  const doGlaux = todos.filter(ehDoGlaux)
  const dosProfessores = todos.filter((a) => !ehDoGlaux(a))

  const opcoes: SegmentedOption<Filtro>[] = [
    { id: 'todos', label: 'Todos', count: todos.length },
    { id: 'glaux', label: 'Glaux', count: doGlaux.length },
    { id: 'professores', label: 'Professores', count: dosProfessores.length },
  ]

  // Entrada: staggerList. Saída: collapse (fade + altura recolhendo).
  const variantesBalao = useMemo(() => ({ ...staggerList.item, recolher: collapse.closed }), [staggerList, collapse])

  const lista = filtro === 'glaux' ? doGlaux : filtro === 'professores' ? dosProfessores : todos
  const visiveis = verTodos ? lista : lista.slice(0, MAX_AVISOS)
  const ocultos = lista.length - MAX_AVISOS

  const executar = (aviso: Aviso, acao: AcaoAviso) => {
    marcarLido(aviso.id)
    if ('to' in acao) navigate(acao.to)
    else toast(acao.toast)
  }

  return (
    <section aria-labelledby="avisos-titulo" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="avisos-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
          Avisos
        </h2>
        <Segmented options={opcoes} value={filtro} onChange={setFiltro} ariaLabel="Filtrar avisos" layoutId="avisos-filtro" />
      </div>

      {lista.length === 0 ? (
        <div className={`${cardSolido} flex flex-col items-center gap-3 px-6 py-12 text-center`}>
          <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Nada novo por aqui</p>
        </div>
      ) : (
        <motion.ul variants={staggerList.container} initial="hidden" animate="show" aria-label="Lista de avisos">
          <AnimatePresence initial={false}>
            {visiveis.map((a) => (
              // Ao dispensar: fade + a altura recolhe; os de baixo sobem com `layout`.
              // pt-1/pr-1/pb-1.5: espaço do ponto de "não lido" e 10px entre balões.
              <motion.li key={a.id} layout variants={variantesBalao} exit="recolher" className="overflow-hidden pb-1.5 pr-1 pt-1">
                <Balao
                  aviso={a}
                  materia={'materiaId' in a ? materiaPorId.get(a.materiaId) : undefined}
                  lido={a.lido || lidos.has(a.id)}
                  onLer={() => marcarLido(a.id)}
                  onAcao={(acao) => executar(a, acao)}
                  onDispensar={() => dispensar(a.id)}
                />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      {ocultos > 0 && (
        <button type="button" onClick={() => setVerTodos((v) => !v)} aria-expanded={verTodos} className={`${linkDiscreto} self-start`}>
          {verTodos ? 'Mostrar menos' : `Ver mais avisos (${ocultos})`}
          {verTodos ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
        </button>
      )}
    </section>
  )
}

// ---------------------------------------------------------------------------
// Balão
// ---------------------------------------------------------------------------

interface BalaoProps {
  aviso: Aviso
  materia?: Materia
  lido: boolean
  onLer: () => void
  onAcao: (acao: AcaoAviso) => void
  onDispensar: () => void
}

const corpoBalao = 'bg-white/80 dark:bg-slate-900/70'

function Balao({ aviso, materia, lido, onLer, onAcao, onDispensar }: BalaoProps) {
  const resumo = aviso.origem === 'professor' ? aviso.titulo : aviso.texto

  return (
    <div className="group flex items-start gap-3">
      <IconeOrigem aviso={aviso} />

      <div className={`relative min-w-0 flex-1 rounded-2xl px-4 py-3 shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10 ${corpoBalao}`}>
        {/* Rabinho de mensagem de chat: só quando quem fala é um agente. */}
        {aviso.origem === 'agente' && (
          <span
            className={`absolute right-full top-3.5 h-3 w-2 ${corpoBalao}`}
            style={{ clipPath: 'polygon(100% 0, 0 50%, 100% 100%)' }}
            aria-hidden="true"
          />
        )}

        {!lido && (
          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent-600 ring-2 ring-white dark:bg-accent-400 dark:ring-slate-900">
            <span className="sr-only">Não lido</span>
          </span>
        )}

        <div className="pr-7">
          {aviso.origem === 'professor' ? (
            <ConteudoProfessor aviso={aviso} materia={materia} onLer={onLer} />
          ) : (
            <>
              <p className="text-sm leading-snug text-slate-800 dark:text-slate-100">{aviso.texto}</p>
              {aviso.origem !== 'bem-estar' && (
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {aviso.origem === 'agente' && materia && <ChipMateria materia={materia} />}
                  {aviso.origem === 'prazo' && (
                    <span className="inline-flex items-center gap-1 text-xs tabular-nums text-slate-600 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {aviso.horario}
                    </span>
                  )}
                  {aviso.acao && (
                    <button
                      type="button"
                      onClick={() => onAcao(aviso.acao!)}
                      className="rounded-md text-sm font-semibold text-accent-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-300"
                    >
                      {aviso.acao.label}
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onDispensar}
          aria-label={`Dispensar aviso: ${resumo}`}
          title="Dispensar"
          // Com mouse: aparece no hover/foco. Em telas de toque: sempre visível.
          className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg text-slate-500 transition-opacity duration-150 hover:bg-slate-900/5 hover:text-slate-800 focus:outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}

/** Só o título em 1 linha; clicar expande e mostra o texto completo. */
function ConteudoProfessor({ aviso, materia, onLer }: { aviso: Extract<Aviso, { origem: 'professor' }>; materia?: Materia; onLer: () => void }) {
  const [aberto, setAberto] = useState(false)
  const { collapse } = useMotionPresets()
  const painelId = `aviso-${aviso.id}-texto`

  const alternar = () => {
    setAberto((v) => !v)
    onLer()
  }

  return (
    <>
      <button
        type="button"
        onClick={alternar}
        aria-expanded={aberto}
        aria-controls={painelId}
        className="block w-full rounded-md text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
      >
        <span className={`block text-sm font-medium text-slate-900 dark:text-slate-100 ${aberto ? '' : 'truncate'}`} title={aviso.titulo}>
          {aviso.titulo}
        </span>
        <span className="mt-0.5 block truncate text-xs text-slate-600 dark:text-slate-400">
          {aviso.professor}
          {materia && ` · ${materia.nome}`}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {aberto && (
          <motion.div key="texto" id={painelId} variants={collapse} initial="closed" animate="open" exit="closed" className="overflow-hidden">
            <p className="pt-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{aviso.texto}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function ChipMateria({ materia }: { materia: Materia }) {
  return (
    <span className={`inline-flex max-w-full items-center truncate rounded-full px-2 py-0.5 text-xs font-semibold ${MATERIA_CORES[materia.cor].badge}`}>
      {materia.nome}
    </span>
  )
}

const circulo = 'relative grid h-9 w-9 shrink-0 place-items-center rounded-full'

/** "Prof. Paulo Reis" → "PR" */
const iniciais = (nome: string) =>
  nome
    .replace(/^Prof(a)?\.\s*/, '')
    .split(' ')
    .filter(Boolean)
    .map((p, i, arr) => (i === 0 || i === arr.length - 1 ? p[0] : ''))
    .join('')
    .toUpperCase()

function IconeOrigem({ aviso }: { aviso: Aviso }) {
  let conteudo: ReactNode
  switch (aviso.origem) {
    case 'agente':
      conteudo = (
        <span
          className={`${circulo} bg-accent-100 text-accent-700 ring-1 ring-inset ring-accent-600/25 dark:bg-accent-500/20 dark:text-accent-300 dark:ring-accent-400/30`}
          title={`Agente ${aviso.agente}`}
        >
          <Bot className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="sr-only">Agente {aviso.agente}:</span>
        </span>
      )
      break
    case 'professor':
      conteudo = (
        <span
          className={`${circulo} bg-slate-200/80 text-slate-700 ring-1 ring-inset ring-slate-900/10 dark:bg-white/10 dark:text-slate-200 dark:ring-white/15`}
          title={aviso.professor}
        >
          <Megaphone className="h-[18px] w-[18px]" aria-hidden="true" />
          <span
            className="absolute -bottom-1 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[9px] font-bold text-slate-700 ring-2 ring-slate-100 dark:bg-slate-700 dark:text-slate-100 dark:ring-slate-950"
            aria-hidden="true"
          >
            {iniciais(aviso.professor)}
          </span>
          <span className="sr-only">Aviso de {aviso.professor}:</span>
        </span>
      )
      break
    case 'prazo':
      conteudo = (
        <span
          className={`${circulo} ${
            aviso.urgencia === 'hoje'
              ? 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
          }`}
        >
          <CalendarClock className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="sr-only">Prazo:</span>
        </span>
      )
      break
    case 'bem-estar':
      conteudo = (
        <span className={`${circulo} bg-teal-100 text-teal-700 ring-1 ring-inset ring-teal-600/25 dark:bg-teal-500/20 dark:text-teal-300 dark:ring-teal-400/30`}>
          <Leaf className="h-[18px] w-[18px]" aria-hidden="true" />
          <span className="sr-only">Bem-estar:</span>
        </span>
      )
      break
  }
  return conteudo
}
