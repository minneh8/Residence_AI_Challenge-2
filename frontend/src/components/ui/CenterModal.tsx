import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useMotionPresets, useReduzirMovimento } from '../../lib/motion'
import { MateriaArt } from './MateriaArt'

interface Props {
  open: boolean
  onClose: () => void
  /** Rótulo acessível do diálogo. */
  label: string
  /**
   * `layoutId` do card de origem: o modal "sai" dele e volta para ele ao fechar.
   * Sem card de origem (ex.: aberto por link), entra com scale 0,96 → 1.
   */
  layoutId?: string
  /** `md` = max-w-lg (eventos); `lg` = max-w-2xl com rolagem interna (resumos). */
  tamanho?: 'md' | 'lg'
  /** Muda quando o conteúdo é trocado com o modal aberto (ex.: lista → evento): faz fade entre eles. */
  contentKey?: string
  /** Chip, título e matéria. O botão X fica fora, fixo no canto. */
  header: ReactNode
  /** Ações no rodapé. */
  footer?: ReactNode
  /** Matéria do conteúdo: mostra a ilustração dela, bem pequena, no cabeçalho. */
  art?: { nome: string; sigla?: string; cor: string }
  children?: ReactNode
}

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Painel de vidro centralizado sobre um fundo escurecido.
 * Animação só com transform e opacidade (o blur do fundo e do vidro é fixo).
 * Esc, clique fora e X fecham; a rolagem do fundo trava; o foco fica preso
 * no modal e volta para quem abriu.
 */
export function CenterModal({ open, onClose, label, layoutId, tamanho = 'md', contentKey = 'conteudo', header, footer, art, children }: Props) {
  const { fadeIn, modalSpring, modalEntrada, modalConteudo } = useMotionPresets()
  const reduzir = useReduzirMovimento()
  const painelRef = useRef<HTMLDivElement>(null)
  const fecharRef = useRef<HTMLButtonElement>(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  // Teclado, trava de rolagem e foco. Depende só de `open`: trocar o conteúdo não reinicia nada.
  useEffect(() => {
    if (!open) return
    const anterior = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    fecharRef.current?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current()
        return
      }
      const painel = painelRef.current
      if (e.key !== 'Tab' || !painel) return
      const focaveis = Array.from(painel.querySelectorAll<HTMLElement>(FOCAVEIS)).filter((el) => el.getClientRects().length > 0)
      if (focaveis.length === 0) {
        e.preventDefault()
        return
      }
      const primeiro = focaveis[0]
      const ultimo = focaveis[focaveis.length - 1]
      const ativo = document.activeElement
      if (!painel.contains(ativo)) {
        e.preventDefault()
        primeiro.focus()
      } else if (e.shiftKey && ativo === primeiro) {
        e.preventDefault()
        ultimo.focus()
      } else if (!e.shiftKey && ativo === ultimo) {
        e.preventDefault()
        primeiro.focus()
      }
    }
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      // Devolve o foco ao card (ou botão) que abriu o modal.
      if (anterior?.isConnected) anterior.focus({ preventScroll: true })
    }
  }, [open])

  // Conteúdo trocado com o modal aberto: quem tinha o foco sumiu, então ele vai para o X.
  const primeiraChave = useRef(true)
  useEffect(() => {
    if (primeiraChave.current) {
      primeiraChave.current = false
      return
    }
    if (open) fecharRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contentKey])

  // Com redução de movimento não há expansão a partir do card: só fade.
  const compartilhado = !reduzir && !!layoutId
  const animacaoPainel = compartilhado
    ? { layoutId, transition: modalSpring }
    : { variants: modalEntrada, initial: 'initial', animate: 'animate', exit: 'exit' }

  // Portal no <body>: ancestrais com transform (transições de página e de aba)
  // não podem virar referência do `fixed` nem cortar o blur do vidro.
  return createPortal(
    <AnimatePresence>
      {open && (
        <div key="center-modal" className="fixed inset-0 z-50">
          <motion.div
            variants={fadeIn}
            initial="initial"
            animate="animate"
            exit="exit"
            // Blur fixo de 6 px; só a opacidade do conjunto anima.
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[6px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 sm:p-8">
            <motion.div
              ref={painelRef}
              role="dialog"
              aria-modal="true"
              aria-label={label}
              {...animacaoPainel}
              // borderRadius no style: o motion corrige o arredondamento durante a expansão.
              style={{ borderRadius: 24 }}
              className={`glass pointer-events-auto relative isolate flex max-h-full w-full flex-col overflow-hidden ${
                tamanho === 'lg' ? 'max-w-2xl' : 'max-w-lg'
              }`}
            >
              <button
                ref={fecharRef}
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                title="Fechar"
                className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-xl text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              {/* propagate: ao fechar, o conteúdo some antes do painel voltar ao card. */}
              <AnimatePresence mode="wait" propagate>
                <motion.div
                  key={contentKey}
                  variants={modalConteudo}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="flex min-h-0 flex-1 flex-col"
                >
                  <div className="relative isolate shrink-0 border-b border-slate-900/[0.06] p-6 pr-16 dark:border-white/[0.08]">
                    {art && (
                      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
                        <MateriaArt materia={art} cor={art.cor} variante="modal" className="absolute bottom-1 right-14 top-1 w-36" />
                      </div>
                    )}
                    {header}
                  </div>
                  {children && <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>}
                  {footer && <div className="shrink-0 border-t border-slate-900/[0.06] p-6 dark:border-white/[0.08]">{footer}</div>}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
