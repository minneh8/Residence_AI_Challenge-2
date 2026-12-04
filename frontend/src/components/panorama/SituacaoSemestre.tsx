import type { ReactNode } from 'react'
import { CalendarClock, Flame, GraduationCap, TriangleAlert } from 'lucide-react'
import { useContagem } from '../../hooks/useContagem'
import { fmtNota } from '../../utils/desempenho'
import type { Panorama } from '../../utils/panorama'
import { GlassPanel } from '../ui/GlassPanel'
import { VariacaoTexto } from '../desempenho/CardsResumo'

/** Vou passar? A frase principal e os 4 números do semestre. */
export function SituacaoSemestre({ situacao }: { situacao: Panorama['situacao'] }) {
  const media = useContagem(situacao.mediaGeral ?? 0)
  const risco = useContagem(situacao.emRisco)
  const proximas = useContagem(situacao.avaliacoesProximas)
  const sequencia = useContagem(situacao.sequencia)
  const emRisco = situacao.emRisco > 0

  return (
    <GlassPanel as="section" aria-labelledby="situacao-titulo" className="p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">Situação do semestre</p>
      <h2 id="situacao-titulo" className="mt-1 text-xl font-semibold text-slate-900 dark:text-white sm:text-2xl">
        {situacao.frase}
      </h2>

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
        <Numero
          icone={<GraduationCap className="h-4 w-4" aria-hidden="true" />}
          rotulo="Média geral (professor)"
          valor={situacao.mediaGeral === null ? '—' : fmtNota(media)}
          rodape={<VariacaoTexto variacao={situacao.variacaoMedia} sufixo="no período" />}
        />
        <Numero
          icone={<TriangleAlert className="h-4 w-4" aria-hidden="true" />}
          rotulo="Matérias em risco"
          valor={String(Math.round(risco))}
          destaque={emRisco ? 'text-red-700 dark:text-red-400' : undefined}
          rodape={<span className="text-slate-600 dark:text-slate-400">{emRisco ? 'Precisam de mais de 8 no que falta ou têm média abaixo de 5' : 'Nenhuma no momento'}</span>}
        />
        <Numero
          icone={<CalendarClock className="h-4 w-4" aria-hidden="true" />}
          rotulo="Avaliações nos próximos 14 dias"
          valor={String(Math.round(proximas))}
          rodape={<span className="text-slate-600 dark:text-slate-400">Provas, listas e entregas</span>}
        />
        <Numero
          icone={<Flame className="h-4 w-4 text-orange-600 dark:text-orange-400" aria-hidden="true" />}
          rotulo="Sequência de estudo"
          valor={`${Math.round(sequencia)} ${situacao.sequencia === 1 ? 'dia' : 'dias'}`}
          rodape={<span className="text-slate-600 dark:text-slate-400">{situacao.sequencia === 1 ? 'Estudou hoje' : 'Seguidos'}</span>}
        />
      </dl>
    </GlassPanel>
  )
}

function Numero({ icone, rotulo, valor, rodape, destaque }: { icone: ReactNode; rotulo: string; valor: string; rodape: ReactNode; destaque?: string }) {
  return (
    <div className="min-w-0">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
        {icone}
        {rotulo}
      </dt>
      <dd className={`mt-1.5 text-3xl font-semibold tabular-nums leading-none ${destaque ?? 'text-slate-900 dark:text-white'}`}>{valor}</dd>
      <dd className="mt-1.5 text-xs">{rodape}</dd>
    </div>
  )
}
