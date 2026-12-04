import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Copy, PencilLine } from 'lucide-react'
import type { Materia, Resumo } from '../../data/mock'
import { capitalize, fmtPt } from '../../lib/time'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { rotaExercicios } from '../../lib/rotas'
import { useToast } from '../Toast'
import { CenterModal } from '../ui/CenterModal'
import { botaoPrincipal, botaoSecundario } from '../ui/estilos'
import { TextoResumo } from './TextoResumo'

export const resumoLayoutId = (id: string) => `resumo-${id}`

/** Texto para copiar: o markdown sem os marcadores de negrito. */
const textoParaCopiar = (r: Resumo, materia?: Materia) =>
  [`# ${r.titulo}`, materia ? materia.nome : '', '', r.conteudo.replace(/\*\*/g, '')].filter((l, i) => i !== 1 || l).join('\n')

/**
 * Leitura do resumo no modal grande, com "Praticar este tema" e "Copiar".
 * `resumo` null fecha o modal (o último fica visível durante a saída).
 */
export function ModalResumo({
  resumo,
  materia,
  onClose,
  comOrigem = true,
}: {
  resumo: Resumo | null
  materia: Materia | undefined
  onClose: () => void
  /** Expande a partir do card (layoutId). false: entra com scale (ex.: recém-gerado). */
  comOrigem?: boolean
}) {
  const navigate = useNavigate()
  const toast = useToast()
  const ultimo = useRef<{ resumo: Resumo; materia?: Materia } | null>(null)
  if (resumo) ultimo.current = { resumo, materia }
  const exibido = ultimo.current

  const copiar = async () => {
    if (!exibido) return
    try {
      await navigator.clipboard.writeText(textoParaCopiar(exibido.resumo, exibido.materia))
      toast('Resumo copiado')
    } catch {
      toast('Não foi possível copiar. Selecione o texto e copie manualmente.')
    }
  }

  const praticar = () => {
    if (!exibido) return
    onClose()
    navigate(rotaExercicios(exibido.materia?.id, exibido.resumo.titulo))
  }

  const m = exibido?.materia

  return (
    <CenterModal
      open={resumo !== null}
      onClose={onClose}
      tamanho="lg"
      label={exibido ? `Resumo: ${exibido.resumo.titulo}` : 'Resumo'}
      layoutId={exibido && comOrigem ? resumoLayoutId(exibido.resumo.id) : undefined}
      contentKey={exibido?.resumo.id}
      art={m ? { nome: m.nome, sigla: m.sigla, cor: MATERIA_CORES[m.cor].hex } : undefined}
      header={
        exibido && (
          <>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Resumo · {capitalize(fmtPt(new Date(exibido.resumo.criadoEm), "d 'de' MMMM"))}
            </p>
            <h2 className="mt-2 text-xl font-semibold leading-snug text-slate-900 dark:text-white">{exibido.resumo.titulo}</h2>
            {m && <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">{m.nome}</p>}
          </>
        )
      }
      footer={
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={copiar} className={`${botaoSecundario} justify-center`}>
            <Copy className="h-4 w-4" aria-hidden="true" /> Copiar
          </button>
          <button type="button" onClick={praticar} className={`${botaoPrincipal} justify-center`}>
            <PencilLine className="h-4 w-4" aria-hidden="true" /> Praticar este tema
          </button>
        </div>
      }
    >
      {exibido && <TextoResumo conteudo={exibido.resumo.conteudo} />}
    </CenterModal>
  )
}
