// Cliente HTTP da API do Glaux. O Vite repassa /api para http://localhost:8000.

/** Erro com mensagem pronta para a tela (a API responde {erro, detalhe}). */
export class ErroApi extends Error {
  constructor(
    message: string,
    readonly detalhe?: string,
    readonly status = 0,
  ) {
    super(message)
    this.name = 'ErroApi'
  }
}

export const MSG_SEM_SERVIDOR = 'Não foi possível falar com o servidor do Glaux.'

const erroCancelado = () => new DOMException('Cancelado pelo usuário.', 'AbortError')

/** true quando o aluno cancelou (não é erro para mostrar). */
export const ehCancelamento = (e: unknown) => e instanceof DOMException && e.name === 'AbortError'

/** Título e detalhe de qualquer erro, para as telas. */
export function textoDoErro(e: unknown): { titulo: string; detalhe?: string } {
  if (e instanceof ErroApi) return { titulo: e.message, detalhe: e.detalhe }
  if (e instanceof Error) return { titulo: e.message }
  return { titulo: 'Algo deu errado.' }
}

async function pedir<T>(metodo: 'GET' | 'POST' | 'DELETE', caminho: string, corpo?: unknown, signal?: AbortSignal): Promise<T> {
  let resposta: Response
  try {
    resposta = await fetch(`/api${caminho}`, {
      method: metodo,
      headers: corpo === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
      signal,
    })
  } catch (e) {
    if (ehCancelamento(e)) throw e
    throw new ErroApi(MSG_SEM_SERVIDOR, 'Confira se a API está rodando na porta 8000.')
  }
  const texto = await resposta.text()
  let json: unknown = null
  try {
    json = texto ? JSON.parse(texto) : null
  } catch {
    json = null
  }
  if (!resposta.ok) {
    const corpoErro = (json ?? {}) as { erro?: string; detalhe?: string | null }
    // Proxy do Vite sem a API no ar responde 500/502 sem JSON.
    if (!corpoErro.erro && resposta.status >= 500) {
      throw new ErroApi(MSG_SEM_SERVIDOR, 'Confira se a API está rodando na porta 8000.', resposta.status)
    }
    throw new ErroApi(corpoErro.erro ?? `Erro ${resposta.status}.`, corpoErro.detalhe ?? undefined, resposta.status)
  }
  return json as T
}

export const get = <T>(caminho: string, signal?: AbortSignal) => pedir<T>('GET', caminho, undefined, signal)
export const post = <T>(caminho: string, corpo?: unknown, signal?: AbortSignal) => pedir<T>('POST', caminho, corpo ?? {}, signal)
export const del = <T>(caminho: string) => pedir<T>('DELETE', caminho)

interface JobJson<T> {
  job_id: string
  estado: 'rodando' | 'ok' | 'erro' | 'cancelado'
  progresso?: Record<string, unknown>
  resultado?: T
  erro?: string
  detalhe?: string | null
}

function esperar(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const t = window.setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(t)
        reject(erroCancelado())
      },
      { once: true },
    )
  })
}

/**
 * Consulta o job a cada segundo até terminar. Cancelar (signal) avisa a API
 * (DELETE /api/jobs/{id}) e rejeita com AbortError.
 */
export async function esperarJob<T>(
  jobId: string,
  opcoes: { signal?: AbortSignal; onProgresso?: (p: Record<string, unknown>) => void } = {},
): Promise<T> {
  const { signal, onProgresso } = opcoes
  try {
    for (;;) {
      if (signal?.aborted) throw erroCancelado()
      const job = await get<JobJson<T>>(`/jobs/${jobId}`, signal)
      if (job.progresso) onProgresso?.(job.progresso)
      if (job.estado === 'ok') return job.resultado as T
      if (job.estado === 'erro') throw new ErroApi(job.erro ?? 'A tarefa falhou.', job.detalhe ?? undefined)
      if (job.estado === 'cancelado') throw erroCancelado()
      await esperar(1000, signal)
    }
  } catch (e) {
    if (ehCancelamento(e)) del(`/jobs/${jobId}`).catch(() => {})
    throw e
  }
}

/** Atalho: dispara a rota que cria o job e espera o resultado. */
export async function rodarJob<T>(
  caminho: string,
  corpo: unknown,
  opcoes: { signal?: AbortSignal; onProgresso?: (p: Record<string, unknown>) => void } = {},
): Promise<T> {
  const { job_id } = await post<{ job_id: string }>(caminho, corpo, opcoes.signal)
  return esperarJob<T>(job_id, opcoes)
}
