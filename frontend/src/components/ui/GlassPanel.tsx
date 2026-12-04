import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

type Props<T extends ElementType> = {
  /** Elemento renderizado (padrão: div). */
  as?: T
  /** `subtle`: mais leve, para controles pequenos (pílulas, segmented control). */
  variant?: 'default' | 'subtle'
  className?: string
  children?: ReactNode
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className' | 'children'>

/** Painel de vidro. Use só em superfícies de navegação/destaque (ver styles/glass.css). */
export function GlassPanel<T extends ElementType = 'div'>({ as, variant = 'default', className = '', children, ...rest }: Props<T>) {
  const Tag: ElementType = as ?? 'div'
  return (
    <Tag className={`${variant === 'subtle' ? 'glass-subtle' : 'glass'} ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
