import { useCallback, useEffect, useRef, useState } from 'react'
import { TEMA_PADRAO, ehTema, type TemaId } from '../lib/temas'

export type Theme = 'light' | 'dark'
/** Escolha do usuário. "system" segue o sistema operacional. */
export type Modo = Theme | 'system'

export interface Preferencias {
  modo: Modo
  tema: TemaId
  reduzirTransparencia: boolean
  reduzirAnimacoes: boolean
}

// O script do index.html lê as mesmas chaves antes da primeira renderização.
const CHAVE = 'glaux-preferencias'
/** Chave antiga (só claro/escuro), lida uma vez para não perder a escolha. */
const CHAVE_ANTIGA = 'glaux-tema'

const PADRAO: Preferencias = { modo: 'system', tema: TEMA_PADRAO, reduzirTransparencia: false, reduzirAnimacoes: false }

function lerPreferencias(): Preferencias {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Partial<Preferencias> | null
    if (salvo) {
      return {
        modo: salvo.modo === 'light' || salvo.modo === 'dark' || salvo.modo === 'system' ? salvo.modo : PADRAO.modo,
        tema: ehTema(salvo.tema) ? salvo.tema : PADRAO.tema,
        reduzirTransparencia: salvo.reduzirTransparencia === true,
        reduzirAnimacoes: salvo.reduzirAnimacoes === true,
      }
    }
    const antigo = localStorage.getItem(CHAVE_ANTIGA)
    if (antigo === 'light' || antigo === 'dark') return { ...PADRAO, modo: antigo }
  } catch {
    // localStorage indisponível ou valor corrompido: usa o padrão
  }
  return PADRAO
}

function salvar(p: Preferencias) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p))
  } catch {
    // segue sem salvar
  }
}

const consultaEscuro = () => window.matchMedia?.('(prefers-color-scheme: dark)')

/** Preferências de aparência e conforto, aplicadas no <html>. */
export function useTema() {
  const [prefs, setPrefs] = useState<Preferencias>(lerPreferencias)
  const [sistemaEscuro, setSistemaEscuro] = useState(() => consultaEscuro()?.matches ?? false)

  // Acompanha o sistema (vale quando o modo é "Sistema").
  useEffect(() => {
    const mq = consultaEscuro()
    if (!mq) return
    const onChange = (e: MediaQueryListEvent) => setSistemaEscuro(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const theme: Theme = prefs.modo === 'system' ? (sistemaEscuro ? 'dark' : 'light') : prefs.modo

  // Aplica no <html>. Na troca de tema/modo (não na abertura), liga uma
  // transição de cor de 300 ms no app inteiro.
  const primeira = useRef(true)
  useEffect(() => {
    const root = document.documentElement
    const animar = !primeira.current && !prefs.reduzirAnimacoes && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    primeira.current = false
    if (animar) root.classList.add('tema-transicao')

    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    root.dataset.tema = prefs.tema
    if (prefs.reduzirTransparencia) root.dataset.transparencia = 'reduzida'
    else delete root.dataset.transparencia
    if (prefs.reduzirAnimacoes) root.dataset.movimento = 'reduzido'
    else delete root.dataset.movimento

    if (!animar) return
    const t = window.setTimeout(() => root.classList.remove('tema-transicao'), 350)
    return () => {
      window.clearTimeout(t)
      root.classList.remove('tema-transicao')
    }
  }, [theme, prefs.tema, prefs.reduzirTransparencia, prefs.reduzirAnimacoes])

  const atualizar = useCallback((parcial: Partial<Preferencias>) => {
    setPrefs((p) => {
      const novo = { ...p, ...parcial }
      salvar(novo)
      return novo
    })
  }, [])

  /** Botão do header: alterna claro/escuro (sai do modo "Sistema"). */
  const toggle = useCallback(() => atualizar({ modo: theme === 'dark' ? 'light' : 'dark' }), [atualizar, theme])

  return { ...prefs, theme, toggle, atualizar }
}

export type TemaContexto = ReturnType<typeof useTema>
