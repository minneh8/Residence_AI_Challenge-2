import { motion } from 'motion/react'
import { CalendarCheck2 } from 'lucide-react'
import type { Materia } from '../../../data/mock'
import { MATERIA_CORES } from '../../../lib/materiaColors'
import { DIAS_ATENCAO, acertoGeral, diasAte, proximoPrazo, textoEm } from '../../../lib/materias'
import { materiaLayoutId, useMotionPresets } from '../../../lib/motion'
import { MateriaArt, useParallax } from '../../ui/MateriaArt'
import { PRAZO_ICONE, PRAZO_ROTULO } from './comum'
import { ProgressRing } from './ProgressRing'

/**
 * Card principal (vidro): quem é a matéria, como o aluno está e o próximo prazo.
 * A sigla e o nome têm os mesmos `layoutId` do card da grade.
 * A ilustração da matéria fica ao fundo, à direita (atrás do anel), com parallax leve no hover.
 */
export function MateriaHero({ materia }: { materia: Materia }) {
  const { sharedLayout } = useMotionPresets()
  const cor = MATERIA_CORES[materia.cor]
  const pct = materia.topicos.length > 0 ? acertoGeral(materia) : null
  const prazo = proximoPrazo(materia)
  const dias = prazo ? diasAte(prazo.data) : null
  const Icone = prazo ? PRAZO_ICONE[prazo.tipo] : CalendarCheck2
  const parallax = useParallax(6)

  return (
    <section aria-label="Resumo da matéria" className="glass relative isolate flex h-full flex-col p-6 sm:p-8 lg:px-10" {...parallax.handlers}>
      {/* O recorte fica num wrapper próprio: a sigla e o nome precisam "voar" para fora do hero sem serem cortados. */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]" aria-hidden="true">
        <MateriaArt
          materia={materia}
          cor={cor.hex}
          variante="hero"
          x={parallax.x}
          y={parallax.y}
          className="absolute -right-2 bottom-[-8%] top-[-8%] w-[62%] sm:right-4"
        />
      </div>

      {/* < 640 px o anel desce para baixo do nome: títulos longos não ficam sob ele. */}
      <div className="flex flex-1 flex-col items-start justify-between gap-5 sm:flex-row sm:items-center sm:gap-10">
        <div className="flex min-w-0 items-center gap-4">
          <motion.span
            layoutId={materiaLayoutId.sigla(materia.id)}
            transition={sharedLayout}
            className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-base font-bold tracking-wide shadow-sm ${cor.solid}`}
            aria-hidden="true"
          >
            {materia.sigla}
          </motion.span>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold leading-tight text-slate-900 [overflow-wrap:anywhere] dark:text-white sm:text-3xl">
              <motion.span layoutId={materiaLayoutId.nome(materia.id)} transition={sharedLayout} className="inline-block text-balance">
                {materia.nome}
              </motion.span>
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{materia.professor}</p>
          </div>
        </div>
        <ProgressRing pct={pct} />
      </div>

      <p className="mt-6 flex items-center gap-2.5 border-t border-slate-900/[0.07] pt-5 text-sm dark:border-white/[0.08]">
        <Icone className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-300" aria-label={prazo ? PRAZO_ROTULO[prazo.tipo] : undefined} aria-hidden={!prazo} />
        {prazo && dias !== null ? (
          <span className="min-w-0 truncate text-slate-800 dark:text-slate-100" title={prazo.titulo}>
            <span className="font-semibold">{prazo.titulo}</span>
            <span className="text-slate-500 dark:text-slate-400"> · </span>
            <span className={dias <= DIAS_ATENCAO ? 'font-semibold text-amber-700 dark:text-amber-400' : ''}>{textoEm(dias)}</span>
          </span>
        ) : (
          <span className="text-slate-700 dark:text-slate-200">Nenhum prazo pela frente</span>
        )}
      </p>
    </section>
  )
}
