import { useCallback, useRef, useState } from 'react'
import { Bell, Link2, LogOut, Moon, Sun, User } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useDismiss } from '../hooks/useDismiss'
import { useMotionPresets } from '../lib/motion'
import { useThemeContext } from '../hooks/ThemeContext'
import { Avatar } from './Avatar'

export const iconBtn =
  'relative grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition-colors duration-200 hover:bg-slate-900/5 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'

/** Tema, notificações e avatar: aparecem no topo de todas as páginas. */
export function HeaderActions() {
  const { theme, toggle } = useThemeContext()
  const { toast } = useMotionPresets()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  useDismiss(menuRef, menuOpen, closeMenu)

  const themeLabel = theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo noturno'

  return (
    <div className="ml-auto flex items-center gap-1">
      <button type="button" onClick={toggle} className={iconBtn} aria-label={themeLabel} title={themeLabel}>
        {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>

      <button type="button" className={iconBtn} aria-label="Notificações: 3 novas" title="Notificações (3 novas)">
        <Bell className="h-5 w-5" />
        <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white/80 dark:ring-slate-900/80">
          3
        </span>
      </button>

      <div ref={menuRef} className="relative ml-1">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="Abrir menu do perfil"
          title="Perfil"
          className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Avatar nome="Caio Peccinato" />
        </button>
        <AnimatePresence>
        {menuOpen && (
          <motion.div
            role="menu"
            variants={toast}
            initial="initial"
            animate="animate"
            exit="exit"
            // Dentro do header (que já tem backdrop-filter) o blur do popover não alcança a página,
            // então o fundo fica mais opaco para manter o contraste.
            className="glass absolute right-0 top-full z-40 mt-2 w-52 overflow-hidden rounded-2xl bg-white/90 p-1.5 dark:bg-slate-900/90"
          >
            {[
              { label: 'Perfil', icon: User },
              { label: 'Conectar Canvas', icon: Link2 },
              { label: 'Sair', icon: LogOut },
            ].map(({ label, icon: Icon }) => (
              <button
                key={label}
                role="menuitem"
                type="button"
                onClick={closeMenu}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-slate-800 transition-colors hover:bg-slate-900/5 dark:text-slate-100 dark:hover:bg-white/10"
              >
                <Icon className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
                {label}
              </button>
            ))}
          </motion.div>
        )}
        </AnimatePresence>
      </div>
    </div>
  )
}
