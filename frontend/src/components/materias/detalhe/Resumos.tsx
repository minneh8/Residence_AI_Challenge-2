import { memo, useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { NotebookPen, Sparkles } from 'lucide-react'
import type { Materia, Resumo } from '../../../data/mock'
import { fmtDiaMes } from '../../../lib/materias'
import { modalSpring, useMotionPresets } from '../../../lib/motion'
import { rotaResumos } from '../../../lib/rotas'
import { ModalResumo, resumoLayoutId } from '../../resumos/ModalResumo'
import { previaResumo } from '../../resumos/TextoResumo'
import { Vazio } from '../../ui/EstadoTela'
import { botaoSecundario, cardSolido } from './comum'

export function Resumos({ materia }: { materia: Materia }) {
  const navigate = useNavigate()
  const { staggerList } = useMotionPresets()
  const [aberto, setAberto] = useState<Resumo | null>(null)
  const fechar = useCallback(() => setAberto(null), [])
  const gerar = () => navigate(rotaResumos(materia.id, { gerar: true }))

  const resumos = [...materia.resumos].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))

  if (resumos.length === 0) {
    return (
      <Vazio
        icone={NotebookPen}
        titulo="Nenhum resumo ainda"
        texto="O Agente Tutor pode montar um resumo das aulas desta matéria para você revisar com calma."
        acao={
          <button type="button" onClick={gerar} className={botaoSecundario}>
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Gerar o primeiro resumo
          </button>
        }
      />
    )
  }

  return (
    <>
      <div className="mb-4 flex justify-end">
        <button type="button" onClick={gerar} className={botaoSecundario}>
          <Sparkles className="h-4 w-4" aria-hidden="true" /> Gerar resumo
        </button>
      </div>
      <motion.ul variants={staggerList.container} initial="hidden" animate="show" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {resumos.map((r) => (
          <motion.li key={r.id} variants={staggerList.item}>
            <ResumoCard resumo={r} onAbrir={setAberto} />
          </motion.li>
        ))}
      </motion.ul>

      <ModalResumo resumo={aberto} materia={materia} onClose={fechar} />
    </>
  )
}

/** Card do resumo. Memo + `layoutId`: o modal sai deste card e volta para ele. */
const ResumoCard = memo(function ResumoCard({ resumo, onAbrir }: { resumo: Resumo; onAbrir: (r: Resumo) => void }) {
  const { hoverLift } = useMotionPresets()
  return (
    <motion.button
      type="button"
      layoutId={resumoLayoutId(resumo.id)}
      onClick={() => onAbrir(resumo)}
      aria-haspopup="dialog"
      {...hoverLift}
      // O hover usa a transição curta; a expansão para o modal usa a spring.
      transition={{ ...hoverLift.transition, layout: modalSpring }}
      style={{ borderRadius: 24 }}
      className={`${cardSolido} flex h-full w-full flex-col p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500`}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{resumo.titulo}</span>
        <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400">{fmtDiaMes(resumo.criadoEm)}</span>
      </span>
      <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{previaResumo(resumo.conteudo)}</span>
    </motion.button>
  )
})
