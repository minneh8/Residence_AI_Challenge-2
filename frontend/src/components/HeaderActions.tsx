import { useCallback, useRef, useState } from 'react'
import { Bell, Link2, LogOut, Moon, Sun, User } from 'lucide-react'
import { useDismiss } from '../hooks/useDismiss'
import { useThemeContext } from '../hooks/ThemeContext'
import { Avatar } from './Avatar'

export const iconBtn =
  'relative grid h-10 w-10 place-items-center rounded-xl text-slate-600 transition-colors duration-200 hover:bg-slate-200/70 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'

/** Tema, notificações e avatar: aparecem no topo de todas as páginas. */
export function HeaderActions() {
  const { theme, toggle } = useThemeContext()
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
        <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-slate-100 dark:ring-slate-900">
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
          className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
        >
          <Avatar nome="Caio Peccinato" />
        </button>
        {menuOpen && (
          <div
            role="menu"
            className="absolute right-0 top-full z-40 mt-2 w-52 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-800"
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
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
