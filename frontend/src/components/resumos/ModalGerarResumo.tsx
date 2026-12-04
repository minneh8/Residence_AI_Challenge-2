import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, ChevronDown, Sparkles } from 'lucide-react'
import type { Materia } from '../../data/mock'
import { gerarResumo, textoDoErro } from '../../services/api'
import type { ResumoDaMateria } from '../../services/tipos'
import { useTarefa } from '../../hooks/useTarefa'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { sugestoesDeTema } from '../../lib/sugestoes'
import { CenterModal } from '../ui/CenterModal'
import { ProgressoAgente } from '../ui/ProgressoAgente'
import { botaoPrincipal } from '../ui/estilos'
import { campoSelect, campoTexto, chip, rotuloCampo } from '../ui/campos'

interface Props {
  open: boolean
  materias: Materia[]
  materiaInicial?: string
  temaInicial?: string
  onClose: () => void
  onGerado: (r: ResumoDaMateria) => void
}

/** Escolher matéria e tema → Agente Tutor (POST /api/resumos) → progresso → abre o resumo. */
export function ModalGerarResumo({ open, materias, materiaInicial, temaInicial, onClose, onGerado }: Props) {
  const [materiaId, setMateriaId] = useState('')
  const [tema, setTema] = useState('')
  const tarefa = useTarefa<ResumoDaMateria>()
  const { estado, iniciar, cancelar, limpar } = tarefa

  // Cada abertura começa com o que veio do link (ou a primeira matéria).
  useEffect(() => {
    if (!open) return
    setMateriaId(materiaInicial && materias.some((m) => m.id === materiaInicial) ? materiaInicial : materias[0]?.id ?? '')
    setTema(temaInicial ?? '')
    limpar()
  }, [open, materiaInicial, temaInicial, materias, limpar])

  const materia = materias.find((m) => m.id === materiaId)
  const opcoesTema = useMemo(() => sugestoesDeTema(materia), [materia])
  const temaValido = tema.trim().length >= 2

  const fechar = () => {
    cancelar()
    onClose()
  }

  const enviar = async (e?: FormEvent) => {
    e?.preventDefault()
    if (!materia || !temaValido) return
    const r = await iniciar((op) => gerarResumo({ materiaId: materia.id, tema: tema.trim() }, op))
    if (r) onGerado(r)
  }

  const erro = estado.fase === 'erro' ? textoDoErro(estado.erro) : null

  return (
    <CenterModal
      open={open}
      onClose={fechar}
      label="Gerar resumo"
      contentKey={estado.fase === 'rodando' ? 'rodando' : 'form'}
      art={materia ? { nome: materia.nome, sigla: materia.sigla, cor: MATERIA_CORES[materia.cor].hex } : undefined}
      header={
        <>
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-700 dark:text-accent-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Agente Tutor
          </p>
          <h2 className="mt-2 text-xl font-semibold leading-snug text-slate-900 dark:text-white">Gerar resumo</h2>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">O resumo usa só o material da matéria e cita as fontes.</p>
        </>
      }
      footer={
        estado.fase !== 'rodando' && (
          <button type="submit" form="form-gerar-resumo" disabled={!materia || !temaValido} className={`${botaoPrincipal} w-full justify-center disabled:opacity-50`}>
            <Sparkles className="h-4 w-4" aria-hidden="true" /> {erro ? 'Tentar de novo' : 'Gerar resumo'}
          </button>
        )
      }
    >
      {estado.fase === 'rodando' ? (
        <ProgressoAgente mensagem="O Glaux está preparando seu resumo…" etapa={estado.etapa} inicio={estado.inicio} onCancelar={cancelar} />
      ) : (
        <form id="form-gerar-resumo" onSubmit={enviar} className="space-y-5">
          {erro && (
            <div role="alert" className="flex gap-3 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">{erro.titulo}</p>
                {erro.detalhe && <p className="mt-0.5">{erro.detalhe}</p>}
              </div>
            </div>
          )}
          <div>
            <label htmlFor="resumo-materia" className={rotuloCampo}>
              Matéria
            </label>
            <div className="relative">
              <select id="resumo-materia" value={materiaId} onChange={(e) => setMateriaId(e.target.value)} className={campoSelect}>
                {materias.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            </div>
          </div>
          <div>
            <label htmlFor="resumo-tema" className={rotuloCampo}>
              Tema ou aula
            </label>
            <input
              id="resumo-tema"
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              placeholder="Ex.: normalização, aula 7, busca em grafos"
              maxLength={200}
              autoComplete="off"
              className={campoTexto}
            />
            {opcoesTema.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2" aria-label="Sugestões de tema">
                {opcoesTema.map((s) => (
                  <button key={s} type="button" onClick={() => setTema(s)} className={chip(tema === s)} title={s}>
                    <span className="truncate">{s}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </form>
      )}
    </CenterModal>
  )
}
