import type { ReactNode } from 'react'
import { useThemeContext } from '../hooks/ThemeContext'
import type { Modo } from '../hooks/useTema'
import { TEMAS } from '../lib/temas'
import { PageHeader } from '../components/PageHeader'
import { Segmented } from '../components/ui/Segmented'
import { Toggle } from '../components/ui/Toggle'
import { cardSolido } from '../components/ui/estilos'
import { CardTema } from '../components/configuracoes/CardTema'

const MODOS: { id: Modo; label: string }[] = [
  { id: 'light', label: 'Claro' },
  { id: 'dark', label: 'Escuro' },
  { id: 'system', label: 'Sistema' },
]

export function ConfiguracoesPage() {
  const { modo, tema, reduzirTransparencia, reduzirAnimacoes, atualizar } = useThemeContext()

  return (
    <>
      <PageHeader title="Configurações" subtitle="Deixe o Glaux do seu jeito" />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 sm:px-6">
        <div className="mx-auto flex max-w-3xl flex-col gap-6">
          <Secao titulo="Aparência" id="aparencia">
            <div className="py-4">
              <p id="modo-rotulo" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Modo
              </p>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">"Sistema" acompanha a configuração do seu computador.</p>
              <div className="mt-3">
                <Segmented options={MODOS} value={modo} onChange={(m) => atualizar({ modo: m })} ariaLabel="Modo" layoutId="config-modo" />
              </div>
            </div>

            <div className="py-4">
              <p id="tema-rotulo" className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Tema de cores
              </p>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                Muda botões, destaques e o fundo. As cores de cada matéria, do Glaux, do professor e dos status continuam as mesmas.
              </p>
              <div role="radiogroup" aria-labelledby="tema-rotulo" className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {TEMAS.map((t) => (
                  <CardTema key={t.id} tema={t} ativo={t.id === tema} onSelect={() => atualizar({ tema: t.id })} />
                ))}
              </div>
            </div>
          </Secao>

          <Secao titulo="Conforto" id="conforto">
            <Toggle
              rotulo="Reduzir transparência"
              descricao="Troca os painéis de vidro por fundos sólidos."
              ligado={reduzirTransparencia}
              onChange={(v) => atualizar({ reduzirTransparencia: v })}
            />
            <Toggle
              rotulo="Reduzir animações"
              descricao="Mantém só transições suaves de opacidade, como no modo de movimento reduzido do sistema."
              ligado={reduzirAnimacoes}
              onChange={(v) => atualizar({ reduzirAnimacoes: v })}
            />
          </Secao>
        </div>
      </div>
    </>
  )
}

function Secao({ titulo, id, children }: { titulo: string; id: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-titulo`} className={`${cardSolido} px-5 pt-4 sm:px-6`}>
      <h2 id={`${id}-titulo`} className="text-base font-semibold text-slate-900 dark:text-white">
        {titulo}
      </h2>
      <div className="divide-y divide-slate-900/[0.06] pb-2 dark:divide-white/[0.08]">{children}</div>
    </section>
  )
}
