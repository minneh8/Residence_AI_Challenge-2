import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, AlertTriangle, ArrowRight, CheckCircle2, FileText, X, XCircle } from 'lucide-react'
import { responderQuestao, textoDoErro } from '../../services/api'
import type { Correcao, PedidoAutoavaliacao, Questao, Referencia, RespostaQuestao } from '../../services/tipos'
import { useTarefa } from '../../hooks/useTarefa'
import { useMotionPresets } from '../../lib/motion'
import { botaoPrincipal, botaoSecundario, cardSolido } from '../ui/estilos'
import { campoTexto } from '../ui/campos'

const fonte = (r: Referencia) => {
  if (!r.arquivo) return null
  const pags = r.pagina && r.paginaFim && r.paginaFim !== r.pagina ? `p. ${r.pagina}–${r.paginaFim}` : r.pagina ? `p. ${r.pagina}` : ''
  return [r.arquivo, pags].filter(Boolean).join(', ')
}

/**
 * Uma questão por vez. Múltipla escolha: clicar responde. Dissertativa: textarea
 * e, sem corretor automático, autoavaliação comparando com o trecho do material.
 * A correção aparece logo abaixo, com aviso quando a confiança é baixa.
 */
export function CartaoQuestao({
  questao,
  numero,
  total,
  correcao,
  onCorrigida,
  onProxima,
  ultima,
}: {
  questao: Questao
  numero: number
  total: number
  correcao: Correcao | undefined
  onCorrigida: (c: Correcao) => void
  onProxima: () => void
  ultima: boolean
}) {
  const { fadeIn, staggerList } = useMotionPresets()
  const [escolha, setEscolha] = useState<string | null>(null)
  const [texto, setTexto] = useState('')
  const [autoavaliar, setAutoavaliar] = useState<PedidoAutoavaliacao | null>(null)
  const envio = useTarefa<RespostaQuestao>()

  const responder = async (resposta: string, autoavaliacao?: 'acertou' | 'errou') => {
    const r = await envio.iniciar((op) => responderQuestao(questao.id, { resposta, autoavaliacao }, op))
    if (!r) return
    if (r.estado === 'autoavaliar') setAutoavaliar(r)
    else onCorrigida(r)
  }

  const clicarAlternativa = (letra: string) => {
    if (correcao || envio.rodando) return
    setEscolha(letra)
    void responder(letra)
  }

  const erroEnvio = envio.estado.fase === 'erro' ? textoDoErro(envio.estado.erro) : null

  return (
    <article aria-labelledby={`q-${questao.id}`} className={`${cardSolido} w-full p-6 sm:p-8`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
        Questão {numero} de {total} · {questao.tipo === 'multipla_escolha' ? 'Múltipla escolha' : 'Dissertativa'} · {questao.assunto}
      </p>
      <h2 id={`q-${questao.id}`} className="mt-3 whitespace-pre-line text-lg leading-relaxed text-slate-900 dark:text-white">
        {questao.enunciado}
      </h2>

      {questao.tipo === 'multipla_escolha' ? (
        <motion.ul variants={staggerList.container} initial="hidden" animate="show" className="mt-6 space-y-2.5" role="list">
          {(questao.alternativas ?? []).map((a) => {
            const certa = correcao?.correta === a.letra
            const marcada = escolha === a.letra || (correcao && !correcao.acertou && escolha === a.letra)
            const estilo = !correcao
              ? marcada
                ? 'border-accent-500 bg-accent/10'
                : 'border-slate-300 bg-white/70 hover:border-accent-400 hover:bg-white dark:border-white/15 dark:bg-white/5 dark:hover:bg-white/10'
              : certa
                ? 'border-emerald-500 bg-emerald-500/10'
                : marcada
                  ? 'border-rose-500 bg-rose-500/10'
                  : 'border-slate-200 opacity-60 dark:border-white/10'
            return (
              <motion.li key={a.letra} variants={staggerList.item}>
                <button
                  type="button"
                  onClick={() => clicarAlternativa(a.letra)}
                  disabled={!!correcao || envio.rodando}
                  aria-pressed={escolha === a.letra}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left text-sm transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 disabled:cursor-default ${estilo}`}
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-900/[0.06] text-xs font-semibold text-slate-800 dark:bg-white/10 dark:text-slate-100">
                    {a.letra}
                  </span>
                  <span className="min-w-0 flex-1 pt-0.5 text-slate-800 dark:text-slate-100">{a.texto}</span>
                  {correcao && certa && <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-label="Correta" />}
                  {correcao && marcada && !certa && <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-label="Sua resposta" />}
                  {envio.rodando && escolha === a.letra && <span className="pt-0.5 text-xs text-slate-500 dark:text-slate-400">Corrigindo…</span>}
                </button>
              </motion.li>
            )
          })}
        </motion.ul>
      ) : (
        <div className="mt-6">
          <label htmlFor={`resp-${questao.id}`} className="sr-only">
            Sua resposta
          </label>
          <textarea
            id={`resp-${questao.id}`}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            disabled={!!correcao || !!autoavaliar || envio.rodando}
            rows={6}
            maxLength={5000}
            placeholder="Escreva sua resposta com suas palavras."
            className={`${campoTexto} h-auto resize-y py-3 leading-relaxed disabled:opacity-70`}
          />
          {!correcao && !autoavaliar && (
            <div className="mt-3 flex items-center justify-end gap-2">
              {envio.rodando && (
                <button type="button" onClick={envio.cancelar} className={botaoSecundario}>
                  <X className="h-4 w-4" aria-hidden="true" /> Cancelar
                </button>
              )}
              <button type="button" disabled={!texto.trim() || envio.rodando} onClick={() => responder(texto)} className={`${botaoPrincipal} disabled:opacity-50`}>
                {envio.rodando ? 'Corrigindo…' : 'Enviar resposta'}
              </button>
            </div>
          )}
        </div>
      )}

      {erroEnvio && (
        <div role="alert" className="mt-4 flex gap-3 rounded-2xl bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">{erroEnvio.titulo}</p>
            {erroEnvio.detalhe && <p className="mt-0.5">{erroEnvio.detalhe}</p>}
            <p className="mt-1 text-xs">Tente responder de novo.</p>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {autoavaliar && !correcao && (
          <motion.div key="auto" variants={fadeIn} initial="initial" animate="animate" exit="exit" className="mt-6 rounded-2xl bg-slate-900/[0.04] p-5 dark:bg-white/[0.05]">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{autoavaliar.mensagem}</p>
            <Trecho referencia={autoavaliar.referencia} />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" disabled={envio.rodando} onClick={() => responder(texto, 'acertou')} className={`${botaoSecundario} justify-center`}>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Acertei
              </button>
              <button type="button" disabled={envio.rodando} onClick={() => responder(texto, 'errou')} className={`${botaoSecundario} justify-center`}>
                <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" /> Errei
              </button>
            </div>
          </motion.div>
        )}

        {correcao && (
          <motion.div key="correcao" variants={staggerList.item} initial="hidden" animate="show" className="mt-6 space-y-4" aria-live="polite">
            <div className={`flex items-start gap-3 rounded-2xl p-4 ${correcao.acertou ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}>
              {correcao.acertou ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              )}
              <div className="min-w-0 text-sm">
                <p className={`font-semibold ${correcao.acertou ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'}`}>
                  {correcao.acertou ? (correcao.classificacao === 'parcialmente_correta' ? 'Quase lá' : 'Certo!') : 'Não foi dessa vez'}
                </p>
                <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-200">{correcao.explicacao}</p>
              </div>
            </div>
            {correcao.aviso && (
              <p className="flex items-start gap-2 rounded-2xl bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {correcao.aviso}
              </p>
            )}
            {(questao.tipo === 'dissertativa' || !correcao.acertou) && correcao.referencia.texto && <Trecho referencia={correcao.referencia} />}
            <div className="flex justify-end">
              <button type="button" onClick={onProxima} className={botaoPrincipal} autoFocus>
                {ultima ? 'Ver resultado' : 'Próxima'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}

function Trecho({ referencia }: { referencia: Referencia }) {
  const f = fonte(referencia)
  return (
    <figure className="mt-3">
      {referencia.texto && (
        <blockquote className="border-l-2 border-slate-300 pl-3 text-sm leading-relaxed text-slate-700 dark:border-white/20 dark:text-slate-300">{referencia.texto}</blockquote>
      )}
      {f && (
        <figcaption className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" /> {f}
        </figcaption>
      )}
    </figure>
  )
}
