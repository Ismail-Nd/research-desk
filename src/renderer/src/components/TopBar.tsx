import { useState } from 'react'
import {
  Add01Icon,
  Book02Icon,
  Search01Icon,
  Setting07Icon,
  CommandIcon,
  Moon02Icon,
  Sun03Icon,
  Logout01Icon,
  HighlighterIcon
} from '@hugeicons/core-free-icons'
import type { AuthUser } from '../types'
import type { Theme } from '../types'
import Icon from './Icon'
import LogoMark from './LogoMark'

export type View = 'library' | 'editor' | 'discover' | 'highlights' | 'settings' | 'reader'

interface Props {
  view: View
  setView: (v: View) => void
  onNew: () => void
  theme: Theme
  onToggleTheme: () => void
  onOpenPalette: () => void
  user: AuthUser | null
  onSignOut: () => void
}

const navItems = [
  { key: 'library' as const, label: 'My Papers', icon: Book02Icon },
  { key: 'discover' as const, label: 'Discover', icon: Search01Icon },
  { key: 'highlights' as const, label: 'Highlights', icon: HighlighterIcon },
  { key: 'settings' as const, label: 'Settings', icon: Setting07Icon }
]

function IconButton({
  onClick,
  title,
  children
}: {
  onClick: () => void
  title: string
  children: React.ReactNode
}): JSX.Element {
  return (
    <button
      onClick={onClick}
      title={title}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-transparent text-mut transition hover:text-txt"
    >
      {children}
    </button>
  )
}

export default function TopBar({
  view,
  setView,
  onNew,
  theme,
  onToggleTheme,
  onOpenPalette,
  user,
  onSignOut
}: Props): JSX.Element {
  const [menuOpen, setMenuOpen] = useState(false)
  const initial = (user?.name || 'U').trim().charAt(0).toUpperCase()

  return (
    <header className="relative flex h-16 shrink-0 items-center gap-2 border-b border-line px-5">
      <button onClick={() => setView('library')} className="mr-2 text-txt" title="ResearchDesk — Home">
        <LogoMark size={30} />
      </button>

      <nav className="flex items-center gap-1">
        {navItems.map((item) => {
          const active =
            view === item.key ||
            (item.key === 'library' && (view === 'editor' || view === 'reader'))
          return (
            <button
              key={item.key}
              onClick={() => setView(item.key)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                active ? 'bg-panel2 text-txt' : 'text-mut hover:text-txt'
              }`}
            >
              <Icon icon={item.icon} size={17} />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onNew}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-bg transition hover:opacity-90"
        >
          <Icon icon={Add01Icon} size={17} strokeWidth={2} />
          New paper
        </button>
        <IconButton onClick={onOpenPalette} title="Command palette (Ctrl/Cmd+K)">
          <Icon icon={CommandIcon} size={17} />
        </IconButton>
        <IconButton onClick={onToggleTheme} title="Toggle theme">
          <Icon icon={theme === 'dark' ? Sun03Icon : Moon02Icon} size={17} />
        </IconButton>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-panel2 text-sm font-semibold text-txt"
            title={user?.name}
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              initial
            )}
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 z-20 mt-2 w-52 overflow-hidden rounded-lg border border-line bg-panel shadow-xl">
                <div className="border-b border-line px-3 py-2.5">
                  <p className="truncate text-sm font-medium text-txt">{user?.name}</p>
                  <p className="truncate text-xs text-faint">
                    {user?.email || (user?.provider === 'local' ? 'Local account' : '')}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setMenuOpen(false)
                    onSignOut()
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-txt transition hover:bg-panel2"
                >
                  <Icon icon={Logout01Icon} size={16} />
                  Sign out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
