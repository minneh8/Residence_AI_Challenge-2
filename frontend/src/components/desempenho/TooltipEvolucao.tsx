import { FONTE_INFO, useCoresDesempenho } from '../../lib/fontes'
import { fmtNota, type PontoEvolucao } from '../../utils/desempenho'

interface Props {
  active?: boolean
  payload?: ReadonlyArray<{ payload?: PontoEvolucao }>
  visivel: { glaux: boolean; professor: boolean }
}

/** Tooltip único: semana + os dois valores originais, cada um na sua cor. */
export function TooltipEvolucao({ active, payload, visivel }: Props) {
  const cores = useCoresDesempenho()
  const ponto = payload?.[0]?.payload
  if (!active || !ponto) return null

  const temGlaux = visivel.glaux && ponto.glauxPct !== null
  const temProf = visivel.professor && ponto.professor !== null
  if (!temGlaux && !temProf) return null

  return (
    // Fica dentro de um painel de vidro: fundo mais opaco para manter o contraste.
    <div className="glass min-w-[11rem] rounded-2xl bg-white/90 px-3.5 py-2.5 text-sm dark:bg-slate-900/90">
      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">Semana de {ponto.rotulo}</p>
      {temGlaux && (
        <p className="mt-1.5 flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: cores.glaux.linha }} aria-hidden="true" />
          <span className="font-semibold" style={{ color: cores.glaux.texto }}>
            {ponto.glauxPct}% de acertos
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">{FONTE_INFO.glaux.label}</span>
        </p>
      )}
      {temProf && (
        <p className="mt-1 flex items-start gap-2">
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: cores.professor.linha }} aria-hidden="true" />
          <span>
            <span className="block font-semibold" style={{ color: cores.professor.texto }}>
              {ponto.professorEhMedia ? 'Média' : 'Nota'} {fmtNota(ponto.professor!)}
              {!ponto.professorEhMedia && ponto.avaliacoes.length > 0 && ` – ${ponto.avaliacoes.join(', ')}`}
            </span>
            {ponto.professorEhMedia && ponto.avaliacoes.length > 0 && (
              <span className="block text-xs text-slate-600 dark:text-slate-400">após {ponto.avaliacoes.join(', ')}</span>
            )}
          </span>
        </p>
      )}
    </div>
  )
}
