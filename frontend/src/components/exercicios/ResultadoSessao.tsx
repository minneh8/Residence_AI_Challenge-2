import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { BookOpenText, RotateCcw, PencilLine, Trophy } from 'lucide-react'
import type { Materia } from '../../data/mock'
import { toneAcerto } from '../../lib/materias'
import { TONES } from '../../lib/tones'
import { rotaResumos } from '../../lib/rotas'
import { useMotionPresets } from '../../lib/motion'
import { AcertoBar } from '../materias/AcertoBar'
import { botaoPrincipal, botaoSecundario, cardSolido, linkDiscreto } from '../ui/estilos'

export interface TopicoResultado {
  nome: string
  acertos: number
  total: number
}

/** Fim da rodada: acertos, desempenho por tópico e próximos passos. */
export function ResultadoSessao({
  materia,
  topico,
  acertos,
  total,
  porTopico,
  erradas,
  onRefazerErradas,
  onNovaRodada,
}: {
  materia: Materia | undefined
  topico: string
  acertos: number
  total: number
  porTopico: TopicoResultado[]
  erradas: number
  onRefazerErradas: () => void
  onNovaRodada: () => void
}) {
  const { staggerList, surgir } = useMotionPresets()
  const pct = total ? Math.round((acertos / total) * 100) : 0
  const tone = TONES[toneAcerto(pct)]

  return (
    <section aria-labelledby="resultado-titulo" className={`${cardSolido} mx-auto w-full max-w-2xl p-6 sm:p-8`}>
      <div className="flex flex-col items-center text-center">
        <motion.span {...surgir(0)} className={`grid h-16 w-16 place-items-center rounded-full ${pct >= 75 ? 'bg-emerald-500/10' : 'bg-slate-900/[0.05] dark:bg-white/[0.06]'}`}>
          <Trophy className={`h-7 w-7 ${tone.text}`} aria-hidden="true" />
        </motion.span>
        <h2 id="resultado-titulo" className="mt-4 text-2xl font-semibold text-slate-900 dark:text-white">
          {acertos} de {total} {acertos === 1 ? 'acerto' : 'acertos'}
        </h2>
        <p className={`mt-1 text-sm font-semibold ${tone.text}`}>{pct}% em {topico}</p>
        {materia && <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{materia.nome}</p>}
      </div>

      {porTopico.length > 0 && (
        <motion.div variants={staggerList.container} initial="hidden" animate="show" className="mt-8 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Desempenho por tópico</h3>
          {porTopico.map((t) => (
            <motion.div key={t.nome} variants={staggerList.item}>
              <AcertoBar label={`${t.nome} (${t.acertos}/${t.total})`} pct={Math.round((t.acertos / t.total) * 100)} />
            </motion.div>
          ))}
        </motion.div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {erradas > 0 ? (
          <button type="button" onClick={onRefazerErradas} className={`${botaoPrincipal} justify-center sm:col-span-3`}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Refazer {erradas === 1 ? 'a errada' : `as ${erradas} erradas`}
          </button>
        ) : null}
        <Link to={rotaResumos(materia?.id, { gerar: true, tema: topico })} className={`${botaoSecundario} justify-center sm:col-span-2`}>
          <BookOpenText className="h-4 w-4" aria-hidden="true" /> Ver resumo do tema
        </Link>
        <button type="button" onClick={onNovaRodada} className={`${botaoSecundario} justify-center`}>
          <PencilLine className="h-4 w-4" aria-hidden="true" /> Nova rodada
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
        Seus resultados já contam no{' '}
        <Link to="/desempenho" className={linkDiscreto}>
          Desempenho
        </Link>
        .
      </p>
    </section>
  )
}
