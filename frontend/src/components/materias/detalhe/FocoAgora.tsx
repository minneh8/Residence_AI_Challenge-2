import type { ReactNode } from 'react'
import { FileText, PencilLine, Sparkles, type LucideIcon } from 'lucide-react'
import type { Materia } from '../../../data/mock'
import { recomendacao, toneAcerto } from '../../../lib/materias'
import { TONES } from '../../../lib/tones'
import { useNavigate } from 'react-router-dom'
import { rotaExercicios, rotaResumos } from '../../../lib/rotas'
import { botaoPrincipal, cardSolido } from './comum'

/** A recomendação mais importante agora, com o único botão principal da tela. */
export function FocoAgora({ materia }: { materia: Materia }) {
  const navigate = useNavigate()
  const rec = recomendacao(materia)

  let titulo: ReactNode
  let apoio: string
  let acao: { label: string; icon: LucideIcon; to: string }

  if (rec.tipo === 'praticar-topico') {
    const { nome, acertos } = rec.topico
    titulo = (
      <>
        Seus acertos em <strong className="font-semibold">{nome}</strong> estão em{' '}
        <span className={TONES[toneAcerto(acertos)].text}>{acertos}%</span>
      </>
    )
    apoio = 'Uma rodada curta de questões já ajuda a fixar o conteúdo.'
    acao = { label: `Praticar ${nome}`, icon: PencilLine, to: rotaExercicios(materia.id, nome) }
  } else if (rec.tipo === 'revisar-prova') {
    titulo = (
      <>
        <strong className="font-semibold">{rec.prazo.titulo}</strong>{' '}
        {rec.dias <= 0 ? 'é hoje' : rec.dias === 1 ? 'é amanhã' : `em ${rec.dias} dias`}
      </>
    )
    apoio = 'Um resumo dos tópicos ajuda a revisar com calma.'
    acao = {
      label: 'Gerar resumo para revisão',
      icon: FileText,
      to: rotaResumos(materia.id, { gerar: true, tema: materia.topicos[0]?.nome ?? rec.prazo.titulo }),
    }
  } else {
    titulo = 'Tudo em dia por aqui'
    apoio = 'Continue praticando para manter o ritmo.'
    acao = { label: 'Praticar questões', icon: PencilLine, to: rotaExercicios(materia.id) }
  }

  const Icone = acao.icon

  return (
    <section aria-labelledby="foco-titulo" className={`${cardSolido} flex h-full flex-col p-6 sm:p-7`}>
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-700 dark:text-accent-300">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Foco de agora
      </p>
      <h2 id="foco-titulo" className="mt-3 text-lg leading-snug text-slate-900 dark:text-white">
        {titulo}
      </h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{apoio}</p>
      {/* Botão no rodapé do card: alinha com a base do hero ao lado. */}
      <div className="mt-auto pt-5">
        <button type="button" onClick={() => navigate(acao.to)} className={`${botaoPrincipal} w-full justify-center`}>
          <Icone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{acao.label}</span>
        </button>
      </div>
    </section>
  )
}
