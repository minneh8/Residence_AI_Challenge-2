// Temas de cores. As variáveis de cada um ficam em styles/temas.css;
// aqui estão só nome, id e as cores da paleta para os cards das Configurações.

export type TemaId = 'glaux' | 'brasa' | 'floresta' | 'brisa' | 'terra' | 'oceano' | 'sol'

export interface Tema {
  id: TemaId
  nome: string
  /** Paleta, da faixa de cima para baixo */
  cores: [string, string, string, string]
}

export const TEMA_PADRAO: TemaId = 'glaux'

export const TEMAS: Tema[] = [
  { id: 'glaux', nome: 'Glaux', cores: ['#3B82F6', '#14B8A6', '#E0F2FE', '#0F172A'] },
  { id: 'brasa', nome: 'Brasa', cores: ['#C00A0A', '#FF4500', '#FFB03B', '#1A4F95'] },
  { id: 'floresta', nome: 'Floresta', cores: ['#24762A', '#5A9E6A', '#FFA800', '#FFD688'] },
  { id: 'brisa', nome: 'Brisa', cores: ['#8BB7BE', '#C1D7CE', '#F4EEA0', '#B15A57'] },
  { id: 'terra', nome: 'Terra', cores: ['#8B7655', '#8E9A7B', '#D9C9A8', '#4A3F2E'] },
  { id: 'oceano', nome: 'Oceano', cores: ['#355B78', '#7BA9CD', '#C9DDEC', '#1E3446'] },
  { id: 'sol', nome: 'Sol', cores: ['#FFD500', '#FFC300', '#FFF3B0', '#3D3000'] },
]

export const ehTema = (v: unknown): v is TemaId => TEMAS.some((t) => t.id === v)
