import { useState, useSyncExternalStore } from 'react'

/**
 * Estado de um modal guardado fora do React. Quem só abre o modal (a página,
 * o calendário) não assina o store, então não re-renderiza ao abrir/fechar:
 * só o componente do modal, que lê o valor com `useModalValor`.
 */
export interface ModalStore<T> {
  get: () => T | null
  abrir: (valor: T) => void
  fechar: () => void
  assinar: (ouvinte: () => void) => () => void
}

export function criarModalStore<T>(): ModalStore<T> {
  let valor: T | null = null
  const ouvintes = new Set<() => void>()
  const definir = (novo: T | null) => {
    valor = novo
    ouvintes.forEach((o) => o())
  }
  return {
    get: () => valor,
    abrir: (v) => definir(v),
    fechar: () => definir(null),
    assinar: (o) => {
      ouvintes.add(o)
      return () => ouvintes.delete(o)
    },
  }
}

/** Um store estável por componente (as funções nunca mudam de identidade). */
export function useModalStore<T>(): ModalStore<T> {
  const [store] = useState(criarModalStore<T>)
  return store
}

/** Valor atual do modal (só o componente do modal deve chamar). */
export function useModalValor<T>(store: ModalStore<T>): T | null {
  return useSyncExternalStore(store.assinar, store.get, store.get)
}
