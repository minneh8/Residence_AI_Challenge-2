import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CalendarX2,
  CheckCircle2,
  ChevronDown,
  FileText,
  NotebookPen,
  PencilLine,
  Sparkles,
} from 'lucide-react'
import type { CategoriaMaterial, Material, Materia, Prazo } from '../../data/mock'
import type { StudyEvent } from '../../types'
import { EVENT_TYPES } from '../../lib/eventTypes'
import { capitalize, fmtPt, fmtRange } from '../../lib/time'
import {
  CATEGORIAS,
  DIAS_ATENCAO,
  diasAte,
  fmtDiaMes,
  prazosPendentes,
  textoDias,
} from '../../lib/materias'
import { Card } from '../Card'
import { Modal } from '../Modal'
import { useToast } from '../Toast'
import { AcertoBar } from './AcertoBar'

const MSG_TUTOR = 'Em breve: integração com o Agente Tutor'
const MSG_GERADOR = 'Em breve: integração com o Agente Gerador'

const emptyText = 'text-sm text-slate-600 dark:text-slate-400'

function PrazoIcon({ tipo }: { tipo: Prazo['tipo'] }) {
  return tipo === 'prova' ? (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400">
      <AlertCircle className="h-4 w-4" aria-label="Prova" />
    </span>
  ) : (
    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
      <PencilLine className="h-4 w-4" aria-label={tipo === 'lista' ? 'Lista' : 'Trabalho'} />
    </span>
  )
}

// ---------------------------------------------------------------------------
// Visão geral
// ---------------------------------------------------------------------------

export function AbaVisaoGeral({ materia, eventos }: { materia: Materia; eventos: StudyEvent[] }) {
  const toast = useToast()
  const navigate = useNavigate()
  const proximos = prazosPendentes(materia).slice(0, 3)
  const topicos = [...materia.topicos].sort((a, b) => a.acertos - b.acertos)

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card title="Próximos prazos">
        {proximos.length === 0 ? (
          <p className={emptyText}>Nenhum prazo pela frente. Aproveite para respirar!</p>
        ) : (
          <ul className="space-y-3">
            {proximos.map((p) => {
              const dias = diasAte(p.data)
              return (
                <li key={p.id} className="flex items-center gap-3">
                  <PrazoIcon tipo={p.tipo} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900 dark:text-slate-100" title={p.titulo}>
                    {p.titulo}
                  </span>
                  <span
                    className={`shrink-0 text-sm tabular-nums ${
                      dias <= DIAS_ATENCAO ? 'font-semibold text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {fmtDiaMes(p.data)} · {textoDias(dias)}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </Card>

      <Card title="Desempenho por tópico">
        {topicos.length === 0 ? (
          <p className={emptyText}>Ainda não há questões respondidas nesta matéria.</p>
        ) : (
          <ul className="space-y-4">
            {topicos.map((t, i) => (
              <li key={t.nome}>
                <AcertoBar
                  label={t.nome}
                  pct={t.acertos}
                  extra={
                    i === 0 ? (
                      <button
                        type="button"
                        onClick={() => toast(MSG_GERADOR)}
                        className="rounded text-xs font-semibold text-blue-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-blue-300"
                      >
                        Praticar este tópico →
                      </button>
                    ) : undefined
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="lg:col-span-2">
        <Card title="Esta semana no calendário">
          {eventos.length === 0 ? (
            <p className={emptyText}>Nenhuma atividade desta matéria nesta semana.</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {eventos.map((e) => {
                const cfg = EVENT_TYPES[e.type]
                const Icon = cfg.icon
                return (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => navigate('/calendario', { state: { eventoId: e.id } })}
                      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-700/50"
                      title="Ver no calendário"
                    >
                      <span className="w-20 shrink-0 text-sm font-medium text-slate-900 dark:text-slate-100">
                        {capitalize(fmtPt(e.start, 'EEE, dd/MM').replace('.', ''))}
                      </span>
                      <span className="w-28 shrink-0 text-sm tabular-nums text-slate-600 dark:text-slate-400">
                        {fmtRange(e.start, e.end)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm text-slate-800 dark:text-slate-200" title={e.title}>
                        {e.title}
                      </span>
                      <span className={`hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline-flex ${cfg.badge}`}>
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {cfg.label}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Materiais
// ---------------------------------------------------------------------------

const ORDEM_CATEGORIAS: CategoriaMaterial[] = ['slide', 'lista', 'livro']

export function AbaMateriais({ materia }: { materia: Materia }) {
  const [abertas, setAbertas] = useState<Set<CategoriaMaterial>>(() => new Set(['slide']))
  const [pdf, setPdf] = useState<Material | null>(null)
  const fecharPdf = useCallback(() => setPdf(null), [])

  const alternar = (c: CategoriaMaterial) =>
    setAbertas((prev) => {
      const next = new Set(prev)
      if (next.has(c)) next.delete(c)
      else next.add(c)
      return next
    })

  return (
    <div className="space-y-3">
      {ORDEM_CATEGORIAS.map((cat) => {
        const itens = materia.materiais
          .filter((m) => m.categoria === cat)
          .sort((a, b) => b.publicadoEm.localeCompare(a.publicadoEm))
        const aberta = abertas.has(cat)
        const painelId = `materiais-${cat}`
        return (
          <section
            key={cat}
            className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition-colors duration-200 dark:bg-slate-800 dark:ring-slate-700"
          >
            <h2>
              <button
                type="button"
                onClick={() => alternar(cat)}
                aria-expanded={aberta}
                aria-controls={painelId}
                className="flex w-full items-center gap-3 px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
              >
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${aberta ? '' : '-rotate-90'}`}
                  aria-hidden="true"
                />
                <span className="flex-1 text-sm font-semibold text-slate-900 dark:text-slate-100">{CATEGORIAS[cat].titulo}</span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                  {itens.length}
                </span>
              </button>
            </h2>
            {aberta && (
              <div id={painelId} className="border-t border-slate-100 px-2 py-2 dark:border-slate-700">
                {itens.length === 0 ? (
                  <p className={`px-3 py-3 ${emptyText}`}>Nenhum material nesta categoria ainda.</p>
                ) : (
                  <ul>
                    {itens.map((m) => {
                      const novo = m.publicadoEm > materia.ultimoAcesso
                      return (
                        <li key={m.id}>
                          <button
                            type="button"
                            onClick={() => setPdf(m)}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-700/50"
                          >
                            <FileText className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-medium text-slate-900 dark:text-slate-100" title={m.nome}>
                                {m.nome}
                              </span>
                              <span className="block text-xs text-slate-600 dark:text-slate-400">
                                Publicado em {fmtPt(new Date(m.publicadoEm), "d 'de' MMM")}
                              </span>
                            </span>
                            {novo && (
                              <span className="shrink-0 rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-blue-500">
                                Novo
                              </span>
                            )}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )}
          </section>
        )
      })}

      <Modal open={pdf !== null} title={pdf?.nome ?? ''} onClose={fecharPdf}>
        <div className="flex flex-col items-center gap-3 rounded-xl bg-slate-50 px-4 py-10 text-center dark:bg-slate-900/50">
          <FileText className="h-8 w-8 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Visualização do PDF em breve</p>
        </div>
      </Modal>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Prazos
// ---------------------------------------------------------------------------

export function AbaPrazos({ materia }: { materia: Materia }) {
  const agora = new Date()
  const ordenados = [...materia.prazos].sort((a, b) => a.data.localeCompare(b.data))
  const proximos = ordenados.filter((p) => new Date(p.data) >= agora)
  const encerrados = ordenados.filter((p) => new Date(p.data) < agora)

  const grupo = (titulo: string, lista: Prazo[], encerrado: boolean) => (
    <Card title={titulo}>
      {lista.length === 0 ? (
        <p className={emptyText}>{encerrado ? 'Nenhum prazo encerrado.' : 'Nenhum prazo pela frente.'}</p>
      ) : (
        <ul className="space-y-3">
          {lista.map((p) => {
            const dias = diasAte(p.data)
            return (
              <li key={p.id} className="flex items-center gap-3">
                <span className={encerrado ? 'opacity-60' : ''}>
                  <PrazoIcon tipo={p.tipo} />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block truncate text-sm font-medium ${
                      encerrado ? 'text-slate-500 line-through dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'
                    }`}
                    title={p.titulo}
                  >
                    {p.titulo}
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400">
                    {capitalize(fmtPt(new Date(p.data), "EEEE, d 'de' MMM 'às' HH:mm"))}
                  </span>
                </span>
                {p.entregue ? (
                  <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Entregue
                  </span>
                ) : encerrado ? (
                  <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">Encerrado</span>
                ) : (
                  <span
                    className={`shrink-0 text-sm tabular-nums ${
                      dias <= DIAS_ATENCAO ? 'font-semibold text-amber-700 dark:text-amber-400' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {dias <= 1 ? capitalize(textoDias(dias)) : `Em ${textoDias(dias)}`}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )

  if (materia.prazos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
        <CalendarX2 className="h-6 w-6 text-slate-500 dark:text-slate-400" aria-hidden="true" />
        <p className={emptyText}>Nenhum prazo cadastrado no Canvas para esta matéria.</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {grupo('Próximos', proximos, false)}
      {grupo('Encerrados', encerrados, true)}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Resumos
// ---------------------------------------------------------------------------

/** As 2 primeiras linhas do resumo, sem a marcação de títulos/listas. */
function previa(conteudo: string) {
  return conteudo
    .split('\n')
    .map((l) => l.replace(/^#+\s*|^-\s*/, '').trim())
    .filter(Boolean)
    .slice(0, 2)
}

export function AbaResumos({ materia }: { materia: Materia }) {
  const toast = useToast()
  const resumos = [...materia.resumos].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))

  if (resumos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-white px-6 py-12 text-center shadow-sm ring-1 ring-slate-200 transition-colors duration-200 dark:bg-slate-800 dark:ring-slate-700">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">
          <NotebookPen className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Nenhum resumo ainda</h2>
        <p className={`max-w-sm ${emptyText}`}>O Agente Tutor pode montar um resumo das aulas desta matéria para você revisar com calma.</p>
        <button
          type="button"
          onClick={() => toast(MSG_TUTOR)}
          className="mt-1 flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus-visible:ring-offset-slate-800"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" /> Gerar o primeiro resumo
        </button>
      </div>
    )
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {resumos.map((r) => {
        const [linha1, linha2] = previa(r.conteudo)
        return (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => toast('Em breve: leitura completa do resumo')}
              className="flex h-full w-full flex-col rounded-2xl bg-white p-5 text-left shadow-sm ring-1 ring-slate-200 transition-[box-shadow,transform,background-color] duration-200 hover:-translate-y-0.5 hover:shadow-md hover:ring-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:bg-slate-800 dark:ring-slate-700 dark:hover:ring-slate-500"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{r.titulo}</span>
                <span className="shrink-0 text-xs text-slate-600 dark:text-slate-400">{fmtDiaMes(r.criadoEm)}</span>
              </span>
              <span className="mt-3 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{linha1}</span>
              <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300" title={linha2}>
                {linha2}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
