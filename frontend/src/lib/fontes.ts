import { Bot, GraduationCap, type LucideIcon } from 'lucide-react'
import { useThemeContext } from '../hooks/ThemeContext'

/** As duas fontes de desempenho. Sempre as mesmas cores na tela inteira. */
export type Fonte = 'glaux' | 'professor'

interface CoresFonte {
  /** Linhas, barras, pontos e amostras de cor */
  linha: string
  /**
   * Texto. No tema claro o sky-400 e o yellow-500 não têm contraste suficiente
   * sobre branco (nem em texto grande), então o texto usa um tom escuro da mesma cor.
   */
  texto: string
}

const CORES: Record<Fonte, { claro: CoresFonte; escuro: CoresFonte }> = {
  glaux: {
    claro: { linha: '#38BDF8', texto: '#0369A1' }, // sky-400 / sky-700
    escuro: { linha: '#7DD3FC', texto: '#7DD3FC' }, // sky-300
  },
  professor: {
    claro: { linha: '#EAB308', texto: '#A16207' }, // yellow-500 / yellow-700
    escuro: { linha: '#FACC15', texto: '#FACC15' }, // yellow-400
  },
}

export const FONTE_INFO: Record<Fonte, { label: string; descricao: string; icon: LucideIcon }> = {
  glaux: { label: 'Glaux', descricao: 'Exercícios do agente', icon: Bot },
  professor: { label: 'Professor', descricao: 'Notas do Canvas', icon: GraduationCap },
}

/** Cores das fontes e do gráfico já resolvidas para o tema atual. */
export function useCoresDesempenho() {
  const { theme } = useThemeContext()
  const escuro = theme === 'dark'
  return {
    glaux: CORES.glaux[escuro ? 'escuro' : 'claro'],
    professor: CORES.professor[escuro ? 'escuro' : 'claro'],
    /** Grade, eixos e linha de aprovação */
    grade: escuro ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)',
    eixo: escuro ? '#94a3b8' : '#475569',
    aprovacao: escuro ? '#94a3b8' : '#64748b',
    /** Fundo atrás dos pontos (anel ao redor) */
    fundo: escuro ? '#0f172a' : '#ffffff',
  }
}
