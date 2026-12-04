import { useCallback, useState } from 'react'
import { getAvisosProfessor, getEventos, getMaterias, getPerfil } from '../services/api'
import { useAsync } from '../hooks/useAsync'
import { useNow } from '../hooks/useNow'
import { useSincronizacao } from '../hooks/useSincronizacao'
import { fmtPt, saudacao } from '../lib/time'
import { PageHeader } from '../components/PageHeader'
import { EventModal, useEventoModal } from '../components/EventModal'
import { PerfilCard } from '../components/inicio/PerfilCard'
import { SyncMateriasCard } from '../components/inicio/SyncMateriasCard'
import { AvisosCard } from '../components/inicio/AvisosCard'
import { HojeCard } from '../components/inicio/HojeCard'
import { ErroCarregar } from '../components/ui/EstadoTela'

export function InicioPage() {
  const agora = useNow()
  const [versao, setVersao] = useState(0)
  const recarregar = useCallback(() => setVersao((v) => v + 1), [])

  const perfilQ = useAsync(getPerfil, [versao])
  const materiasQ = useAsync(getMaterias, [versao])
  const eventosQ = useAsync(getEventos, [versao])
  const avisosQ = useAsync(getAvisosProfessor, [versao])
  const perfil = perfilQ.data
  const materias = materiasQ.data
  const eventos = eventosQ.data
  const avisosProfessor = avisosQ.data
  const erro = [perfilQ, materiasQ, eventosQ, avisosQ].find((q) => q.error && !q.data)?.error

  const sync = useSincronizacao(recarregar)
  // Estado do modal fora da página: abrir/fechar não re-renderiza o Início.
  const modal = useEventoModal()

  const carregando = !perfil || !materias || !eventos || !avisosProfessor

  const primeiroNome = perfil?.nome.split(' ')[0]

  return (
    <>
      <PageHeader
        title={primeiroNome ? `${saudacao(agora)}, ${primeiroNome}` : saudacao(agora)}
        subtitle={fmtPt(agora, "EEEE, d 'de' MMMM")}
      />

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6 sm:px-6">
        {erro ? (
          <ErroCarregar erro={erro} onTentar={recarregar} className="mx-auto max-w-xl" />
        ) : carregando ? (
          <div className="grid gap-6 lg:grid-cols-12" role="status" aria-label="Carregando">
            <div className="skeleton h-[420px] rounded-3xl lg:col-span-4" />
            <div className="space-y-3 lg:col-span-5">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="skeleton h-20 rounded-2xl" />
              ))}
            </div>
            <div className="skeleton h-[420px] rounded-3xl lg:col-span-3" />
            <span className="sr-only">Carregando…</span>
          </div>
        ) : (
          // < 1024px: Hoje e Avisos primeiro, Perfil e Matérias depois.
          // minmax(0,1fr)/min-w-0: nenhuma coluna estica além da tela em celulares.
          <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-12">
            <div className="order-3 flex min-w-0 flex-col gap-5 lg:order-1 lg:col-span-4">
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

            <div className="order-2 min-w-0 lg:col-span-5">
              <AvisosCard eventos={eventos} materias={materias} avisosProfessor={avisosProfessor} agora={agora} />
            </div>

            {/* No desktop, o Hoje estica até a altura da linha (fim do card Matérias) e rola por dentro. */}
            <div className="relative order-1 min-w-0 lg:order-3 lg:col-span-3 lg:self-stretch">
              <HojeCard
                eventos={eventos}
                agora={agora}
                onSelect={modal.abrirEvento}
                onVerMais={modal.abrirLista}
                className="lg:absolute lg:inset-0"
              />
            </div>
          </div>
        )}
      </div>

      <EventModal store={modal.store} />
    </>
  )
}
