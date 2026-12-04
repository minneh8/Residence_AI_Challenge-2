import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react'
import type { Materia, Prazo, Topico } from '../../../data/mock'
import { capitalize, fmtPt } from '../../../lib/time'
import { DIAS_ATENCAO, diasAte, prazosPendentes, textoEm, toneAcerto, topicosPorAcerto } from '../../../lib/materias'
import { useMotionPresets } from '../../../lib/motion'
import { TONES } from '../../../lib/tones'
import { PRAZO_ICONE, PRAZO_ROTULO, TituloSecao, cardSolido, linkDiscreto, textoVazio } from './comum'

const TOPICOS_VISIVEIS = 3
const PRAZOS_VISIVEIS = 2

/** Coluna principal da Visão geral: tópicos, do que precisa de mais atenção. */
export function Topicos({ materia }: { materia: Materia }) {
  return (
    <div className={cardSolido}>
      <TopicosSecao topicos={topicosPorAcerto(materia)} />
    </div>
  )
}

/** Coluna lateral da Visão geral: os próximos prazos (fica visível ao rolar os tópicos). */
export function PrazosLateral({ materia }: { materia: Materia }) {
  return (
    <div className={cardSolido}>
      <Prazos materia={materia} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Tópicos
// ---------------------------------------------------------------------------

function TopicosSecao({ topicos }: { topicos: Topico[] }) {
  const [aberto, setAberto] = useState(false)
  const { collapse } = useMotionPresets()
  const visiveis = topicos.slice(0, TOPICOS_VISIVEIS)
  const resto = topicos.slice(TOPICOS_VISIVEIS)

  return (
    <section aria-labelledby="vg-topicos" className="p-6">
      <TituloSecao id="vg-topicos" extra={topicos.length > 0 ? 'Do que precisa de mais atenção' : undefined}>
        Tópicos
      </TituloSecao>

      {topicos.length === 0 ? (
        <p className={textoVazio}>Ainda não há questões respondidas nesta matéria.</p>
      ) : (
        <>
          <ul className="space-y-4">
            {visiveis.map((t, i) => (
              <li key={t.nome}>
                <TopicoBar topico={t} index={i} />
              </li>
            ))}
          </ul>

          <AnimatePresence initial={false}>
            {aberto && (
              <motion.ul
                key="resto"
                id="vg-topicos-resto"
                variants={collapse}
                initial="closed"
                animate="open"
                exit="closed"
                className="overflow-hidden"
              >
                {resto.map((t, i) => (
                  <li key={t.nome} className="pt-4">
                    <TopicoBar topico={t} index={i} />
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>

          {resto.length > 0 && (
            <button
              type="button"
              onClick={() => setAberto((v) => !v)}
              aria-expanded={aberto}
              aria-controls="vg-topicos-resto"
              className={`${linkDiscreto} mt-5`}
            >
              {aberto ? 'Mostrar menos' : `Ver todos os tópicos (${topicos.length})`}
              {aberto ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
            </button>
          )}
        </>
      )}
    </section>
  )
}

/** Barra fina com o % à direita; cresce ao aparecer, em sequência pelo índice. */
function TopicoBar({ topico, index }: { topico: Topico; index: number }) {
  const { growBar } = useMotionPresets()
  const tone = TONES[toneAcerto(topico.acertos)]
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="min-w-0 truncate text-slate-800 dark:text-slate-200">{topico.nome}</span>
        <span className={`shrink-0 font-semibold tabular-nums ${tone.text}`}>{topico.acertos}%</span>
      </div>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-900/[0.07] dark:bg-white/10"
        role="progressbar"
        aria-valuenow={topico.acertos}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${topico.nome}: ${topico.acertos}% de acertos`}
      >
        <motion.div
          className={`h-full rounded-full ${tone.bar}`}
          initial={{ width: 0 }}
          animate={{ width: `${topico.acertos}%` }}
          transition={growBar(index)}
        />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Prazos
// ---------------------------------------------------------------------------

function Prazos({ materia }: { materia: Materia }) {
  const [aberto, setAberto] = useState(false)
  const { collapse } = useMotionPresets()
  const agora = new Date()

  const pendentes = prazosPendentes(materia, agora)
  const encerrados = materia.prazos.filter((p) => !pendentes.includes(p)).sort((a, b) => b.data.localeCompare(a.data))
  const proximos = pendentes.slice(0, PRAZOS_VISIVEIS)
  const resto = [...pendentes.slice(PRAZOS_VISIVEIS), ...encerrados]

  return (
    <section aria-labelledby="vg-prazos" className="p-6">
      <TituloSecao id="vg-prazos">Prazos</TituloSecao>

      {proximos.length === 0 ? (
        <p className={`flex items-center gap-2 ${textoVazio}`}>
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          Nenhum prazo pela frente.
        </p>
      ) : (
        <ul className="-my-1">
          {proximos.map((p) => (
            <PrazoLinha key={p.id} prazo={p} agora={agora} />
          ))}
        </ul>
      )}

      <AnimatePresence initial={false}>
        {aberto && (
          <motion.ul
            key="resto"
            id="vg-prazos-resto"
            variants={collapse}
            initial="closed"
            animate="open"
            exit="closed"
            className="overflow-hidden"
          >
            {resto.map((p) => (
              <PrazoLinha key={p.id} prazo={p} agora={agora} />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>

      {resto.length > 0 && (
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          aria-controls="vg-prazos-resto"
          className={`${linkDiscreto} mt-4`}
        >
          {aberto ? 'Mostrar menos' : `Ver todos (${materia.prazos.length})`}
          {aberto ? <ChevronUp className="h-4 w-4" aria-hidden="true" /> : <ChevronDown className="h-4 w-4" aria-hidden="true" />}
        </button>
      )}
    </section>
  )
}

function PrazoLinha({ prazo, agora }: { prazo: Prazo; agora: Date }) {
  const data = new Date(prazo.data)
  const encerrado = !!prazo.entregue || data < agora
  const dias = diasAte(prazo.data, agora)
  const Icone = PRAZO_ICONE[prazo.tipo]

  return (
    <li className="flex items-center gap-3 py-2.5">
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-900/[0.05] text-slate-600 dark:bg-white/[0.06] dark:text-slate-300 ${
          encerrado ? 'opacity-70' : ''
        }`}
      >
        <Icone className="h-4 w-4" aria-label={PRAZO_ROTULO[prazo.tipo]} />
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={`truncate text-sm font-medium ${
            encerrado ? 'text-slate-500 line-through dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'
          }`}
          title={prazo.titulo}
        >
          {prazo.titulo}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {capitalize(fmtPt(data, "EEE, d 'de' MMM").replace('.', ''))}
        </p>
      </div>
      {prazo.entregue ? (
        <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Entregue
        </span>
      ) : encerrado ? (
        <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400">Encerrado</span>
      ) : (
        <span
          className={`shrink-0 text-sm tabular-nums ${
            dias <= DIAS_ATENCAO ? 'font-semibold text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {textoEm(dias)}
        </span>
      )}
    </li>
  )
}
