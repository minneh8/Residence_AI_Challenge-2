import { motion } from 'motion/react'
import { Check, Info } from 'lucide-react'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { useMotionPresets } from '../../lib/motion'
import { TONES } from '../../lib/tones'
import { fmtNota, MEDIA_APROVACAO } from '../../utils/desempenho'
import { fmtProxima, type FaixaNecessaria, type LinhaFalta } from '../../utils/panorama'
import { cardSolido } from '../ui/estilos'

const FAIXA: Record<FaixaNecessaria, { tone: 'verde' | 'ambar' | 'vermelho'; rotulo: string }> = {
  garantido: { tone: 'verde', rotulo: 'Já garantido' },
  tranquilo: { tone: 'verde', rotulo: 'Tranquilo' },
  atencao: { tone: 'ambar', rotulo: 'Atenção' },
  dificil: { tone: 'vermelho', rotulo: 'Difícil' },
}

/** O bloco mais importante: quanto cada matéria ainda precisa para fechar com 6,0. */
export function QuantoFalta({ linhas }: { linhas: LinhaFalta[] }) {
  return (
    <section aria-labelledby="falta-titulo" className={`${cardSolido} p-5 sm:p-6`}>
      <div className="flex items-center gap-2">
        <h2 id="falta-titulo" className="text-base font-semibold text-slate-900 dark:text-white">
          Quanto falta para passar
        </h2>
        <span className="group relative inline-flex">
          <button
            type="button"
            aria-describedby="falta-explicacao"
            className="grid h-6 w-6 place-items-center rounded-full text-slate-500 transition-colors hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Como é calculado</span>
          </button>
          <span
            id="falta-explicacao"
            role="tooltip"
            className="pointer-events-none absolute left-0 top-full z-20 mt-2 hidden w-64 max-w-[70vw] rounded-xl bg-slate-900 px-3 py-2 text-xs font-medium text-white shadow-lg group-focus-within:block group-hover:block dark:bg-slate-100 dark:text-slate-900"
          >
            Calculado com os pesos de cada avaliação: P1 35%, P2 35% e listas 30%. Mostra a média que você precisa no que falta para fechar com 6,0.
          </span>
        </span>
      </div>
      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">Da matéria que mais precisa para a que menos precisa</p>

      {/* Cabeçalho das colunas (desktop) */}
      <div
        className="mt-4 hidden grid-cols-[minmax(0,1.5fr)_5rem_minmax(0,1fr)_12.5rem_minmax(0,0.9fr)] gap-4 px-2 text-xs font-medium text-slate-500 dark:text-slate-400 md:grid"
        aria-hidden="true"
      >
        <span>Matéria</span>
        <span>Média atual</span>
        <span>Próxima avaliação</span>
        <span>Para fechar com 6,0</span>
        <span>Até 10</span>
      </div>

      <ul className="mt-2 divide-y divide-slate-900/[0.06] dark:divide-white/[0.08]">
        {linhas.map((l, i) => (
          <li key={l.materia.id}>
            <Linha linha={l} index={i} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function Linha({ linha, index }: { linha: LinhaFalta; index: number }) {
  const { growBar } = useMotionPresets()
  const { materia, nota, proxima } = linha
  const faixa = FAIXA[nota.faixa]
  const tone = TONES[faixa.tone]
  const media = nota.mediaAtual
  const toneMedia = media === null ? null : TONES[media >= MEDIA_APROVACAO ? 'verde' : media >= 5 ? 'ambar' : 'vermelho']

  return (
    <div className="grid grid-cols-2 items-center gap-x-4 gap-y-2 px-2 py-3.5 md:grid-cols-[minmax(0,1.5fr)_5rem_minmax(0,1fr)_12.5rem_minmax(0,0.9fr)]">
      <div className="col-span-2 flex min-w-0 items-center gap-2.5 md:col-span-1">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${MATERIA_CORES[materia.cor].strip}`} aria-hidden="true" />
        <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{materia.nome}</span>
      </div>

      <p className="text-sm text-slate-700 dark:text-slate-300">
        <span className="text-xs text-slate-500 dark:text-slate-400 md:hidden">Média </span>
        <span className="font-semibold tabular-nums text-slate-900 dark:text-white">{media === null ? '—' : fmtNota(media)}</span>
      </p>

      <p className="truncate text-sm text-slate-700 dark:text-slate-300">
        {proxima ? fmtProxima(proxima) : <span className="text-slate-500 dark:text-slate-400">Nada agendado</span>}
      </p>

      <p className="col-span-2 flex items-center gap-2 md:col-span-1">
        {nota.faixa === 'garantido' ? (
          <span className={`inline-flex items-center gap-1.5 text-sm font-semibold ${tone.text}`}>
            <Check className="h-4 w-4" aria-hidden="true" /> Já garantido
          </span>
        ) : (
          <>
            <span className="whitespace-nowrap text-sm text-slate-700 dark:text-slate-300">
              Precisa de <strong className={`text-lg font-bold tabular-nums ${tone.text}`}>{nota.necessaria === null ? '—' : fmtNota(nota.necessaria)}</strong>
            </span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone.chip}`}>{faixa.rotulo}</span>
          </>
        )}
      </p>

      {/* Média atual até 10, com um marcador em 6,0 */}
      <div className="col-span-2 md:col-span-1">
        <div
          className="relative h-2 rounded-full bg-slate-900/[0.07] dark:bg-white/10"
          role="img"
          aria-label={media === null ? 'Sem notas ainda' : `Média atual ${fmtNota(media)} de 10; a linha marca 6,0`}
        >
          {media !== null && toneMedia && (
            <motion.div
              className={`h-full rounded-full ${toneMedia.bar}`}
              initial={{ width: 0 }}
              animate={{ width: `${media * 10}%` }}
              transition={growBar(index)}
            />
          )}
          <span className="absolute -top-1 bottom-[-4px] w-0.5 rounded-full bg-slate-700 dark:bg-slate-200" style={{ left: `${MEDIA_APROVACAO * 10}%` }} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
