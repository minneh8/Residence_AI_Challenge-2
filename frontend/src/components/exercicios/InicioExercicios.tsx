import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AlertCircle, ChevronDown, PencilLine, Sparkles } from 'lucide-react'
import type { Materia } from '../../data/mock'
import type { TipoExercicio } from '../../services/tipos'
import { textoDoErro } from '../../services/api'
import { topicosPorAcerto } from '../../lib/materias'
import { sugestoesDeTema } from '../../lib/sugestoes'
import { MATERIA_CORES } from '../../lib/materiaColors'
import { Segmented } from '../ui/Segmented'
import { botaoPrincipal, cardSolido } from '../ui/estilos'
import { campoSelect, campoTexto, chip, rotuloCampo } from '../ui/campos'

export interface PedidoSessao {
  materiaId: string
  topico: string
  quantidade: 5 | 10
  tipo: TipoExercicio
}

const QUANTIDADES = [
  { id: '5' as const, label: '5 questões' },
  { id: '10' as const, label: '10 questões' },
]

const TIPOS: { id: TipoExercicio; label: string }[] = [
  { id: 'multipla_escolha', label: 'Múltipla escolha' },
  { id: 'dissertativa', label: 'Dissertativa' },
  { id: 'misto', label: 'Misto' },
]

/** Escolher matéria → tópico (o pior vem sugerido) → quantidade → tipo. */
export function InicioExercicios({
  materias,
  inicial,
  erro,
  onComecar,
}: {
  materias: Materia[]
  inicial: Partial<PedidoSessao>
  /** Erro da última tentativa de gerar (mostrado no topo do formulário). */
  erro: unknown
  onComecar: (p: PedidoSessao) => void
}) {
  const [materiaId, setMateriaId] = useState(() =>
    inicial.materiaId && materias.some((m) => m.id === inicial.materiaId) ? inicial.materiaId : materias[0]?.id ?? '',
  )
  const materia = materias.find((m) => m.id === materiaId)
  const pior = materia ? topicosPorAcerto(materia)[0] : undefined
  const [topico, setTopico] = useState(() => inicial.topico ?? pior?.nome ?? '')
  /** true depois que o aluno digita ou escolhe um tópico: trocar de matéria não apaga a escolha. */
  const [editado, setEditado] = useState(!!inicial.topico)
  const [quantidade, setQuantidade] = useState<'5' | '10'>(inicial.quantidade === 10 ? '10' : '5')
  const [tipo, setTipo] = useState<TipoExercicio>(inicial.tipo ?? 'multipla_escolha')

  // Trocar de matéria sugere o pior tópico dela (se o aluno ainda não escolheu outro).
  useEffect(() => {
    if (!editado) setTopico(pior?.nome ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materiaId])

  const escolherTopico = (t: string) => {
    setTopico(t)
    setEditado(true)
  }

  const opcoes = useMemo(() => sugestoesDeTema(materia), [materia])
  const valido = !!materia && topico.trim().length >= 2
  const textoErro = erro ? textoDoErro(erro) : null

  const enviar = (e: FormEvent) => {
    e.preventDefault()
    if (!valido) return
    onComecar({ materiaId, topico: topico.trim(), quantidade: quantidade === '10' ? 10 : 5, tipo })
  }

  return (
    <form onSubmit={enviar} className={`${cardSolido} mx-auto w-full max-w-2xl p-6 sm:p-8`}>
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-700 dark:text-accent-300">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Agente Gerador
      </p>
      <h2 className="mt-2 text-xl font-semibold text-slate-900 dark:text-white">Nova rodada de questões</h2>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">As questões saem do material da matéria. Cada resposta atualiza seu desempenho.</p>

      {textoErro && (
        <div role="alert" className="mt-5 flex gap-3 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{textoErro.titulo}</p>
            {textoErro.detalhe && <p className="mt-0.5">{textoErro.detalhe}</p>}
          </div>
        </div>
      )}

      <div className="mt-6 space-y-6">
        <div>
          <label htmlFor="ex-materia" className={rotuloCampo}>
            1. Matéria
          </label>
          <div className="relative">
            {materia && (
              <span className={`pointer-events-none absolute left-3.5 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full ${MATERIA_CORES[materia.cor].strip}`} aria-hidden="true" />
            )}
            <select id="ex-materia" value={materiaId} onChange={(e) => setMateriaId(e.target.value)} className={`${campoSelect} pl-8`}>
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
          <label htmlFor="ex-topico" className={rotuloCampo}>
            2. Tópico
          </label>
          <input
            id="ex-topico"
            value={topico}
            onChange={(e) => escolherTopico(e.target.value)}
            placeholder="Ex.: normalização, junções, grafos"
            maxLength={200}
            autoComplete="off"
            className={campoTexto}
          />
          {opcoes.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Sugestões de tópico">
              {opcoes.map((s) => (
                <button key={s} type="button" onClick={() => escolherTopico(s)} className={chip(topico === s)} title={s}>
                  <span className="truncate">{s}</span>
                  {pior && s === pior.nome && (
                    <span className="shrink-0 rounded-full bg-rose-500/15 px-1.5 text-[10px] font-semibold uppercase text-rose-700 dark:text-rose-300">{pior.acertos}%</span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <span id="ex-qtd" className={rotuloCampo}>
              3. Quantidade
            </span>
            <Segmented options={QUANTIDADES} value={quantidade} onChange={setQuantidade} ariaLabel="Quantidade de questões" layoutId="ex-qtd-indicador" />
          </div>
          <div className="sm:col-span-7">
            <span id="ex-tipo" className={rotuloCampo}>
              4. Tipo
            </span>
            <Segmented options={TIPOS} value={tipo} onChange={setTipo} ariaLabel="Tipo de questão" layoutId="ex-tipo-indicador" />
          </div>
        </div>
      </div>

      <button type="submit" disabled={!valido} className={`${botaoPrincipal} mt-8 w-full justify-center disabled:opacity-50`}>
        <PencilLine className="h-4 w-4" aria-hidden="true" /> Começar
      </button>
    </form>
  )
}
