import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, BookOpen, SearchX } from 'lucide-react'
import { gerarQuestoes, getMaterias, peekMaterias } from '../services/api'
import type { Correcao, Questao, SessaoExercicios } from '../services/tipos'
import { useAsync } from '../hooks/useAsync'
import { useTarefa } from '../hooks/useTarefa'
import { growBar, useMotionPresets } from '../lib/motion'
import { PageHeader } from '../components/PageHeader'
import { InicioExercicios, type PedidoSessao } from '../components/exercicios/InicioExercicios'
import { CartaoQuestao } from '../components/exercicios/CartaoQuestao'
import { ResultadoSessao, type TopicoResultado } from '../components/exercicios/ResultadoSessao'
import { ErroCarregar, Vazio } from '../components/ui/EstadoTela'
import { ProgressoAgente } from '../components/ui/ProgressoAgente'
import { botaoSecundario, cardSolido } from '../components/ui/estilos'

type Fase = 'inicio' | 'sessao' | 'final'

/**
 * Exercícios do Agente Gerador: início (matéria, tópico, quantidade, tipo) →
 * uma questão por vez com correção logo após responder → resultado.
 * Link: /exercicios?materia=<id>&topico=<tópico> já abre com os campos preenchidos.
 */
export function ExerciciosPage() {
  const [params] = useSearchParams()
  const { pageTransition } = useMotionPresets()
  const materiasQ = useAsync(getMaterias, [], peekMaterias())
  const materias = materiasQ.data

  const [pedido, setPedido] = useState<Partial<PedidoSessao>>(() => ({
    materiaId: params.get('materia') ?? undefined,
    topico: params.get('topico') ?? undefined,
  }))
  const geracao = useTarefa<SessaoExercicios>()
  const [sessao, setSessao] = useState<SessaoExercicios | null>(null)
  const [fase, setFase] = useState<Fase>('inicio')
  /** Questões da rodada atual (todas, ou só as erradas ao refazer). */
  const [fila, setFila] = useState<Questao[]>([])
  const [indice, setIndice] = useState(0)
  const [correcoes, setCorrecoes] = useState<Record<string, Correcao>>({})
  /** Muda a cada rodada: os cartões começam limpos ao refazer. */
  const [rodada, setRodada] = useState(0)

  const comecar = async (p: PedidoSessao) => {
    setPedido(p)
    const s = await geracao.iniciar((op) => gerarQuestoes(p, op))
    if (!s) return
    setSessao(s)
    if (s.status !== 'ok') return
    setFila(s.questoes)
    setIndice(0)
    setCorrecoes({})
    setRodada((r) => r + 1)
    setFase('sessao')
  }

  const proxima = () => {
    if (indice + 1 < fila.length) setIndice(indice + 1)
    else setFase('final')
  }

  const refazerErradas = () => {
    if (!sessao) return
    const erradas = sessao.questoes.filter((q) => !correcoes[q.id]?.acertou)
    setCorrecoes((c) => {
      const novo = { ...c }
      erradas.forEach((q) => delete novo[q.id])
      return novo
    })
    setFila(erradas)
    setIndice(0)
    setRodada((r) => r + 1)
    setFase('sessao')
  }

  const novaRodada = () => {
    geracao.limpar()
    setSessao(null)
    setFase('inicio')
  }

  const resultado = useMemo(() => {
    const questoes = sessao?.questoes ?? []
    const porTopico = new Map<string, TopicoResultado>()
    for (const q of questoes) {
      const t = porTopico.get(q.assunto) ?? { nome: q.assunto, acertos: 0, total: 0 }
      t.total += 1
      if (correcoes[q.id]?.acertou) t.acertos += 1
      porTopico.set(q.assunto, t)
    }
    const acertos = questoes.filter((q) => correcoes[q.id]?.acertou).length
    return {
      acertos,
      total: questoes.length,
      erradas: questoes.length - acertos,
      porTopico: [...porTopico.values()].sort((a, b) => a.acertos / a.total - b.acertos / b.total),
    }
  }, [sessao, correcoes])

  const materiaDaSessao = materias?.find((m) => m.id === (sessao?.materiaId ?? pedido.materiaId))
  const respondidas = fila.filter((q) => correcoes[q.id]).length
  const questao = fila[indice]

  // Conteúdo de cada estado (troca com fade + 8 px).
  let chave: string
  let conteudo: JSX.Element
  if (!materias && materiasQ.error) {
    chave = 'erro'
    conteudo = <ErroCarregar erro={materiasQ.error} onTentar={materiasQ.recarregar} className="mx-auto max-w-2xl" />
  } else if (!materias) {
    chave = 'carregando'
    conteudo = <div className={`${cardSolido} skeleton mx-auto h-[480px] w-full max-w-2xl`} role="status" aria-label="Carregando" />
  } else if (materias.length === 0) {
    chave = 'sem-materias'
    conteudo = (
      <Vazio
        icone={BookOpen}
        titulo="Nenhuma matéria ainda"
        texto="Sincronize o Canvas na tela Início para praticar com o material das aulas."
        className="mx-auto max-w-2xl"
      />
    )
  } else if (geracao.estado.fase === 'rodando') {
    chave = 'gerando'
    conteudo = (
      <div className={`${cardSolido} mx-auto w-full max-w-2xl p-6`}>
        <ProgressoAgente mensagem="O Glaux está montando suas questões…" etapa={geracao.estado.etapa} inicio={geracao.estado.inicio} onCancelar={geracao.cancelar} />
      </div>
    )
  } else if (fase === 'inicio' && sessao?.status === 'sem_material') {
    chave = 'sem-material'
    conteudo = (
      <Vazio
        icone={SearchX}
        titulo="Não encontrei material para esse tópico"
        texto={sessao.mensagem ?? 'Tente outro tópico ou sincronize o Canvas.'}
        acao={
          <button type="button" onClick={novaRodada} className={botaoSecundario}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Escolher outro tópico
          </button>
        }
        className="mx-auto max-w-2xl"
      />
    )
  } else if (fase === 'sessao' && questao) {
    chave = `sessao-${rodada}`
    conteudo = (
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-4 flex items-center gap-3">
          <div
            className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900/[0.06] dark:bg-white/10"
            role="progressbar"
            aria-label="Progresso da rodada"
            aria-valuemin={0}
            aria-valuemax={fila.length}
            aria-valuenow={respondidas}
          >
            <motion.div className="h-full rounded-full bg-accent" initial={false} animate={{ width: `${(respondidas / fila.length) * 100}%` }} transition={growBar()} />
          </div>
          <span className="shrink-0 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-400">
            {respondidas}/{fila.length}
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={`${rodada}-${questao.id}`} variants={pageTransition} initial="initial" animate="animate" exit="exit">
            <CartaoQuestao
              questao={questao}
              numero={indice + 1}
              total={fila.length}
              correcao={correcoes[questao.id]}
              onCorrigida={(c) => setCorrecoes((atual) => ({ ...atual, [questao.id]: c }))}
              onProxima={proxima}
              ultima={indice + 1 === fila.length}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    )
  } else if (fase === 'final' && sessao) {
    chave = `final-${rodada}`
    conteudo = (
      <ResultadoSessao
        materia={materiaDaSessao}
        topico={sessao.topico}
        acertos={resultado.acertos}
        total={resultado.total}
        porTopico={resultado.porTopico}
        erradas={resultado.erradas}
        onRefazerErradas={refazerErradas}
        onNovaRodada={novaRodada}
      />
    )
  } else {
    chave = 'inicio'
    conteudo = (
      <InicioExercicios
        materias={materias}
        inicial={pedido}
        erro={geracao.estado.fase === 'erro' ? geracao.estado.erro : null}
        onComecar={comecar}
      />
    )
  }

  return (
    <>
      <PageHeader title="Exercícios" subtitle={materiaDaSessao && fase !== 'inicio' ? `${materiaDaSessao.nome} · ${sessao?.topico ?? ''}` : 'Pratique com questões do seu material'} />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-10 sm:px-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={chave} variants={pageTransition} initial="initial" animate="animate" exit="exit" className="pt-2">
            {conteudo}
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  )
}
