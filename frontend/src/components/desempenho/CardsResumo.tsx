import type { ReactNode } from 'react'
import { Clock, TriangleAlert } from 'lucide-react'
import { useContagem } from '../../hooks/useContagem'
import { FONTE_INFO, useCoresDesempenho } from '../../lib/fontes'
import { fmtNota, type Resumo, type Variacao } from '../../utils/desempenho'
import { cardSolido } from '../ui/estilos'

export function CardsResumo({ resumo }: { resumo: Resumo }) {
  const cores = useCoresDesempenho()
  const media = useContagem(resumo.mediaProfessor.valor ?? 0)
  const acertos = useContagem(resumo.acertosGlaux.valor ?? 0)
  const horas = useContagem(resumo.estudoSemana.valor)
  const IconeProf = FONTE_INFO.professor.icon
  const IconeGlaux = FONTE_INFO.glaux.icon

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Resumo">
      <Card
        rotulo="Média com o professor"
        icone={<IconeProf className="h-4 w-4" style={{ color: cores.professor.texto }} aria-hidden="true" />}
        valor={
          resumo.mediaProfessor.valor === null ? (
            <SemDados />
          ) : (
            <span style={{ color: cores.professor.texto }}>{fmtNota(media)}</span>
          )
        }
        variacao={resumo.mediaProfessor.variacao}
      />
      <Card
        rotulo="Acertos no Glaux"
        icone={<IconeGlaux className="h-4 w-4" style={{ color: cores.glaux.texto }} aria-hidden="true" />}
        valor={
          resumo.acertosGlaux.valor === null ? <SemDados /> : <span style={{ color: cores.glaux.texto }}>{Math.round(acertos)}%</span>
        }
        variacao={resumo.acertosGlaux.variacao}
      />
      <li className="rounded-3xl bg-red-50/80 p-5 shadow-sm ring-1 ring-red-900/5 dark:bg-red-500/10 dark:ring-red-400/15">
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-800 dark:text-red-300">
          <TriangleAlert className="h-4 w-4" aria-hidden="true" />
          {resumo.maisDificil?.rotulo ?? 'Matéria mais difícil'}
        </p>
        {resumo.maisDificil ? (
          <>
            <p className="mt-2 line-clamp-2 text-lg font-semibold leading-snug text-red-900 dark:text-red-200" title={resumo.maisDificil.nome}>
              {resumo.maisDificil.nome}
            </p>
            <p className="mt-1 text-xs text-red-800 dark:text-red-300">{resumo.maisDificil.detalhe}</p>
          </>
        ) : (
          <SemDados />
        )}
      </li>
      <Card
        rotulo="Estudo na semana"
        icone={<Clock className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />}
        valor={<span className="text-slate-900 dark:text-white">{Math.round(horas)} h</span>}
        variacao={resumo.estudoSemana.variacao}
      />
    </ul>
  )
}

function Card({ rotulo, icone, valor, variacao }: { rotulo: string; icone: ReactNode; valor: ReactNode; variacao: Variacao | null }) {
  return (
    <li className={`${cardSolido} p-5`}>
      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
        {icone}
        {rotulo}
      </p>
      <p className="mt-2 text-3xl font-semibold tabular-nums leading-none">{valor}</p>
      <p className="mt-2 text-xs">
        <VariacaoTexto variacao={variacao} />
      </p>
    </li>
  )
}

/** ▲ verde (melhorou) ou ▼ vermelho (piorou), contra o período anterior. */
export function VariacaoTexto({ variacao, sufixo = 'vs. período anterior' }: { variacao: Variacao | null; sufixo?: string }) {
  if (!variacao) return <span className="text-slate-600 dark:text-slate-400">Sem período anterior para comparar</span>
  if (variacao.valor === 0) return <span className="text-slate-600 dark:text-slate-400">Estável {sufixo}</span>
  const subiu = variacao.valor > 0
  return (
    <span>
      <span className={`font-semibold ${subiu ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
        <span aria-hidden="true">{subiu ? '▲' : '▼'}</span>
        <span className="sr-only">{subiu ? 'Subiu' : 'Caiu'}</span> {variacao.texto}
      </span>{' '}
      <span className="text-slate-600 dark:text-slate-400">{sufixo}</span>
    </span>
  )
}

const SemDados = () => <span className="text-base font-medium text-slate-500 dark:text-slate-400">Sem dados</span>
