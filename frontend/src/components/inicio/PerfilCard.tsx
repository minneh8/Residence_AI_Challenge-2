import { CheckCircle2, RefreshCw } from 'lucide-react'
import type { Materia, Perfil } from '../../data/mock'
import type { EstadoGeral } from '../../hooks/useSincronizacao'
import { DIAS_SEMANA, acertoGeral, diasAte, prazosPendentes, toneAcerto } from '../../lib/materias'
import { TONES } from '../../lib/tones'
import { tempoRelativo } from '../../lib/time'
import { Avatar } from '../Avatar'
import { GlassPanel } from '../ui/GlassPanel'
import { useToast } from '../Toast'

const HORAS_DESATUALIZADO = 24

interface Props {
  perfil: Perfil
  materias: Materia[]
  agora: Date
  geral: EstadoGeral
  bloqueado: boolean
  onSincronizar: () => void
}

// Tamanhos de texto do card: text-xl (nome e números) e text-sm (o resto).
export function PerfilCard({ perfil, materias, agora, geral, bloqueado, onSincronizar }: Props) {
  const toast = useToast()

  const prazosSemana = materias.reduce(
    (n, m) => n + prazosPendentes(m, agora).filter((p) => diasAte(p.data, agora) < DIAS_SEMANA).length,
    0,
  )
  const acertos = materias.length
    ? Math.round(materias.reduce((s, m) => s + acertoGeral(m), 0) / materias.length)
    : 0

  const horasDesdeSync = (agora.getTime() - new Date(perfil.ultimaSincronizacao).getTime()) / 3_600_000

  return (
    <GlassPanel as="section" aria-label="Seu perfil" className="p-5">
      <div className="flex items-center gap-4">
        <Avatar nome={perfil.nome} url={perfil.avatarUrl || undefined} size="lg" />
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold text-slate-900 dark:text-slate-100" title={perfil.nome}>
            {perfil.nome}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {perfil.curso} · {perfil.semestre}º semestre
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2 text-center">
        <Info valor={String(materias.length)} rotulo={materias.length === 1 ? 'matéria' : 'matérias'} />
        <Info valor={String(prazosSemana)} rotulo={prazosSemana === 1 ? 'prazo na semana' : 'prazos na semana'} />
        <Info valor={`${acertos}%`} rotulo="de acertos" cor={TONES[toneAcerto(acertos)].text} />
      </dl>

      <p className="mt-5 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
        {!perfil.canvasConectado ? (
          <>
            <Bolinha cor="bg-red-500" />
            Canvas desconectado
            <button
              type="button"
              onClick={() => toast('Em breve: conexão com o Canvas')}
              className="rounded font-semibold text-accent-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-accent-300"
            >
              Conectar
            </button>
          </>
        ) : horasDesdeSync > HORAS_DESATUALIZADO ? (
          <>
            <Bolinha cor="bg-amber-500" />
            Última sincronização há mais de 24 h
          </>
        ) : (
          <>
            <Bolinha cor="bg-emerald-500" />
            Canvas conectado · sincronizado {tempoRelativo(perfil.ultimaSincronizacao, agora)}
          </>
        )}
      </p>

      <BotaoSincronizar geral={geral} bloqueado={bloqueado || !perfil.canvasConectado} onClick={onSincronizar} />
    </GlassPanel>
  )
}

function Info({ valor, rotulo, cor = 'text-slate-900 dark:text-slate-100' }: { valor: string; rotulo: string; cor?: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="text-sm text-slate-600 dark:text-slate-300">{rotulo}</dt>
      <dd className={`text-xl font-semibold tabular-nums ${cor}`}>{valor}</dd>
    </div>
  )
}

const Bolinha = ({ cor }: { cor: string }) => <span className={`h-2 w-2 shrink-0 rounded-full ${cor}`} aria-hidden="true" />

function BotaoSincronizar({ geral, bloqueado, onClick }: { geral: EstadoGeral; bloqueado: boolean; onClick: () => void }) {
  const rodando = geral.fase === 'sincronizando'
  const base =
    'mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold shadow-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-800 disabled:cursor-not-allowed'

  if (geral.fase === 'sucesso') {
    const n = geral.novos
    return (
      <div role="status" className={`${base} ${TONES.verde.box}`}>
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
        Tudo atualizado · {n === 0 ? 'nenhum material novo' : `${n} ${n === 1 ? 'novo material' : 'novos materiais'}`}
      </div>
    )
  }

  const progresso = geral.fase === 'sincronizando' ? geral.progresso : null

  return (
    <div>
      {geral.fase === 'erro' && (
        <p role="alert" className={`mt-4 text-sm ${TONES.vermelho.text}`} title={geral.mensagem}>
          Não foi possível sincronizar.
        </p>
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={rodando || bloqueado}
        className={`${base} ${geral.fase === 'erro' ? 'mt-2' : ''} bg-accent text-accent-contrast hover:bg-accent-hover disabled:opacity-60 disabled:hover:bg-accent`}
      >
        <RefreshCw className={`h-4 w-4 ${rodando ? 'animate-spin' : ''}`} aria-hidden="true" />
        {rodando ? 'Sincronizando…' : geral.fase === 'erro' ? 'Tentar de novo' : 'Sincronizar Canvas'}
      </button>
      {rodando && (
        <div className="mt-2" aria-live="polite">
          <div className="h-1 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-accent-500 transition-all duration-500 dark:bg-accent-400"
              style={{ width: progresso ? `${(progresso.indice / progresso.total) * 100}%` : '4%' }}
            />
          </div>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {progresso ? `${progresso.materia} (${progresso.indice} de ${progresso.total})` : 'Conectando ao Canvas…'}
          </p>
        </div>
      )}
    </div>
  )
}
