import { motion } from 'motion/react'
import { useMotionPresets } from '../../lib/motion'
import type { Insight } from '../../utils/desempenho'
import { BalaoAgente } from '../ui/BalaoAgente'

/** 2 a 3 observações do Glaux geradas a partir dos dados. */
export function Insights({ insights }: { insights: Insight[] }) {
  const { staggerList } = useMotionPresets()
  if (insights.length === 0) return null

  return (
    <section aria-labelledby="insights-titulo">
      <h2 id="insights-titulo" className="mb-3 text-base font-semibold text-slate-900 dark:text-white">
        O que o Glaux percebeu
      </h2>
      <motion.ul
        key={insights.map((i) => i.id).join('|')}
        variants={staggerList.container}
        initial="hidden"
        animate="show"
        className="grid gap-3 lg:grid-cols-3"
      >
        {insights.map((i) => (
          <motion.li key={i.id} variants={staggerList.item} className="pl-0.5">
            <BalaoAgente>{i.texto}</BalaoAgente>
          </motion.li>
        ))}
      </motion.ul>
    </section>
  )
}
