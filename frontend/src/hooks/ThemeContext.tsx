import { createContext, useContext, type ReactNode } from 'react'
import { useTema, type TemaContexto } from './useTema'

const ThemeContext = createContext<TemaContexto | null>(null)

/** Modo claro/escuro, tema de cores e preferências de conforto. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const value = useTema()
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useThemeContext() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useThemeContext precisa estar dentro de <ThemeProvider>')
  return ctx
}
