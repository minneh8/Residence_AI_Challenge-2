import { useCallback, useState } from 'react'
import type { StudyEvent } from '../types'
import { getEventos, getMaterias, getPerfil } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useNow } from '../hooks/useNow'
import { useSincronizacao } from '../hooks/useSincronizacao'
import { fmtPt, saudacao } from '../lib/time'
import { PageHeader } from '../components/PageHeader'
import { EventPanel } from '../components/EventPanel'
import { PerfilCard } from '../components/inicio/PerfilCard'
import { SyncMateriasCard } from '../components/inicio/SyncMateriasCard'
import { AvisosCard } from '../components/inicio/AvisosCard'
import { HojeCard } from '../components/inicio/HojeCard'

const skeleton = 'animate-pulse rounded-2xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'

export function InicioPage() {
  const agora = useNow()
  const [versao, setVersao] = useState(0)
  const recarregar = useCallback(() => setVersao((v) => v + 1), [])

  const { data: perfil } = useAsync(getPerfil, [versao])
  const { data: materias } = useAsync(getMaterias, [versao])
  const { data: eventos } = useAsync(getEventos, [])

  const sync = useSincronizacao(recarregar)
  const [selecionado, setSelecionado] = useState<StudyEvent | null>(null)
  const fecharPainel = useCallback(() => setSelecionado(null), [])

  const primeiroNome = perfil?.nome.split(' ')[0]
  const carregando = !perfil || !materias || !eventos

  return (
    <>
      <PageHeader
        title={primeiroNome ? `${saudacao(agora)}, ${primeiroNome}` : saudacao(agora)}
        subtitle={fmtPt(agora, "EEEE, d 'de' MMMM")}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        {carregando ? (
          <div className="grid gap-5 lg:grid-cols-12" aria-hidden="true">
            <div className={`h-[560px] lg:col-span-4 ${skeleton}`} />
            <div className={`h-[560px] lg:col-span-4 ${skeleton}`} />
            <div className={`h-[560px] lg:col-span-4 ${skeleton}`} />
          </div>
        ) : (
          // < 1024px: Hoje e Avisos primeiro, Perfil e Matérias depois.
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="order-3 flex flex-col gap-5 lg:order-1 lg:col-span-4">
              <PerfilCard
                perfil={perfil}
                materias={materias}
                agora={agora}
                geral={sync.geral}
                bloqueado={sync.algumaLinhaRodando}
                onSincronizar={sync.sincronizarTudo}
              />
              <SyncMateriasCard
                materias={materias}
                agora={agora}
                geral={sync.geral}
                linhas={sync.linhas}
                onSincronizar={sync.sincronizarUma}
              />
            </div>

            <div className="order-2 lg:col-span-4">
              <AvisosCard eventos={eventos} materias={materias} agora={agora} />
            </div>

            {/* No desktop, o card "Hoje" acompanha a altura da coluna da esquerda. */}
            <div className="relative order-1 h-[560px] lg:order-3 lg:col-span-4 lg:h-auto">
              <HojeCard eventos={eventos} agora={agora} onSelect={setSelecionado} className="h-full lg:absolute lg:inset-0" />
            </div>
          </div>
        )}
      </div>

      <EventPanel event={selecionado} onClose={fecharPainel} />
    </>
  )
}
