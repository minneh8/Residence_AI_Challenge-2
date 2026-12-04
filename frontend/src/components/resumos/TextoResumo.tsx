import type { ReactNode } from 'react'

/** "**negrito**" dentro de uma linha. */
function comNegrito(texto: string): ReactNode[] {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((parte, i) =>
    parte.startsWith('**') && parte.endsWith('**') && parte.length > 4 ? (
      <strong key={i} className="font-semibold text-slate-900 dark:text-white">
        {parte.slice(2, -2)}
      </strong>
    ) : (
      parte
    ),
  )
}

/** Primeiro parágrafo do resumo (pula títulos e itens de lista). */
export function previaResumo(conteudo: string) {
  const linha = conteudo.split('\n').find((l) => l.trim() && !l.trim().startsWith('#') && !l.trim().startsWith('-')) ?? ''
  return linha.replace(/\*\*/g, '')
}

/**
 * Formata o markdown simples dos resumos do Agente Tutor: "## Título" (Visão Geral
 * da Aula, Conceitos-Chave, Aplicações, O que costuma cair em provas, Fontes),
 * "- item", "**negrito**" e parágrafos.
 */
export function TextoResumo({ conteudo }: { conteudo: string }) {
  const blocos: ReactNode[] = []
  let itens: string[] = []

  const fecharLista = () => {
    if (itens.length === 0) return
    blocos.push(
      <ul key={`ul-${blocos.length}`} className="mt-2 list-disc space-y-1.5 pl-5 marker:text-slate-400 dark:marker:text-slate-500">
        {itens.map((t, i) => (
          <li key={i}>{comNegrito(t)}</li>
        ))}
      </ul>,
    )
    itens = []
  }

  for (const linha of conteudo.split('\n')) {
    const t = linha.trim()
    if (t.startsWith('- ')) {
      itens.push(t.slice(2))
      continue
    }
    fecharLista()
    if (t.startsWith('#')) {
      const titulo = t.replace(/^#+\s*/, '')
      blocos.push(
        <h3
          key={`h-${blocos.length}`}
          className={`mt-7 text-sm font-semibold first:mt-0 ${
            titulo === 'Fontes' ? 'text-slate-600 dark:text-slate-400' : 'text-slate-900 dark:text-white'
          }`}
        >
          {titulo}
        </h3>,
      )
    } else if (t) {
      blocos.push(
        <p key={`p-${blocos.length}`} className="mt-2">
          {comNegrito(t)}
        </p>,
      )
    }
  }
  fecharLista()

  return <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">{blocos}</div>
}
