import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ChevronRight } from 'lucide-react'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { FONTE_INFO, useCoresDesempenho, type Fonte } from '../../lib/fontes'
import { materiaLayoutId, useMotionPresets } from '../../lib/motion'
import { TONES } from '../../lib/tones'
import { DIFICULDADE_INFO, fmtNota, type LinhaRanking } from '../../utils/desempenho'
import { cardSolido, textoVazio } from '../ui/estilos'

/** Da mais difícil para a mais fácil, pela média das duas fontes. */
export function RankingMaterias({ linhas }: { linhas: LinhaRanking[] }) {
  return (
    <section aria-labelledby="ranking-titulo" className={`${cardSolido} p-5 sm:p-6`}>
      <h2 id="ranking-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
        Matérias: da mais difícil para a mais fácil
      </h2>
      {linhas.length === 0 ? (
        <p className={`mt-4 ${textoVazio}`}>Ainda não há notas nem exercícios neste período.</p>
      ) : (
        <ol className="-mx-2 mt-3 space-y-1">
          {linhas.map((l, i) => (
            <li key={l.materia.id}>
              <Linha linha={l} index={i} />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function Linha({ linha, index }: { linha: LinhaRanking; index: number }) {
  const { sharedLayout } = useMotionPresets()
  const { materia, dificuldade, tendencia } = linha
  const info = DIFICULDADE_INFO[dificuldade]

  return (
    <Link
      to={`/materias/${materia.id}`}
      // Mantém a tela montada durante a troca, para a sigla/nome "voarem" até o hero.
      state={{ transicaoCompartilhada: true }}
      className="group block rounded-2xl px-2 py-3 transition-colors duration-150 hover:bg-slate-900/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:hover:bg-white/[0.05]"
    >
      {/* Em telas estreitas, tendência e chip descem para a linha de baixo em vez de espremer o nome. */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <motion.span
          layoutId={materiaLayoutId.sigla(materia.id)}
          transition={sharedLayout}
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${MATERIA_CORES[materia.cor].strip}`}
          aria-hidden="true"
        />
        <span className="min-w-[10rem] flex-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
          <motion.span layoutId={materiaLayoutId.nome(materia.id)} transition={sharedLayout} className="inline-block max-w-full truncate align-top">
            {materia.nome}
          </motion.span>
        </span>
        {tendencia !== null && tendencia !== 0 && (
          <span
            className={`shrink-0 text-xs font-semibold tabular-nums ${tendencia > 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}
            title="Comparado ao período anterior"
          >
            <span aria-hidden="true">{tendencia > 0 ? '▲' : '▼'}</span>
            <span className="sr-only">{tendencia > 0 ? 'Subiu' : 'Caiu'}</span> {fmtNota(Math.abs(tendencia))}
          </span>
        )}
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${TONES[info.tone].chip}`}>{info.label}</span>
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300" aria-hidden="true" />
      </div>

      <div className="mt-2.5 grid grid-cols-1 gap-x-3 gap-y-1.5 pl-5 sm:grid-cols-2 sm:pr-6">
        <Barra fonte="glaux" valor={linha.glaux} index={index * 2} />
        <Barra fonte="professor" valor={linha.professor} index={index * 2 + 1} />
      </div>
    </Link>
  )
}

function Barra({ fonte, valor, index }: { fonte: Fonte; valor: number | null; index: number }) {
  const cores = useCoresDesempenho()
  const { growBar } = useMotionPresets()
  const rotulo = FONTE_INFO[fonte].label

  return (
    <div className="flex items-center gap-2">
      <div
        className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/10"
        role="img"
        aria-label={valor === null ? `${rotulo}: sem nota no período` : `${rotulo}: ${fmtNota(valor)} de 10`}
      >
        {valor !== null && (
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: cores[fonte].linha }}
            initial={{ width: 0 }}
            animate={{ width: `${valor * 10}%` }}
            transition={growBar(index)}
          />
        )}
      </div>
      <span className="w-8 shrink-0 text-right text-xs font-semibold tabular-nums" style={{ color: valor === null ? undefined : cores[fonte].texto }}>
        {valor === null ? <span className="font-normal text-slate-500 dark:text-slate-400">—</span> : fmtNota(valor)}
      </span>
    </div>
  )
}
