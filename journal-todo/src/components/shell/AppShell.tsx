import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useJournal } from '../../journal/context.ts'
import { toISODate } from '../../lib/date.ts'
import { useTheme } from '../../lib/theme.ts'
import { useMediaQuery } from '../../lib/useMediaQuery.ts'
import { useNow } from '../../lib/useNow.ts'
import { useTodos } from '../../todo/context.ts'
import { dueBucket } from '../../todo/due.ts'
import Icon from '../Icon.tsx'
import CreateMenu from './CreateMenu.tsx'
import MiniCalendar from './MiniCalendar.tsx'

const SIDEBAR_KEY = 'app.sidebar'

export default function AppShell({ children }: { children: ReactNode }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [desktopOpen, setDesktopOpen] = useState(() => localStorage.getItem(SIDEBAR_KEY) !== 'closed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const open = isDesktop ? desktopOpen : mobileOpen
  const { pathname } = useLocation()
  // The floating Create button would cover the form while writing.
  const onEditor = pathname === '/journal/new' || pathname.endsWith('/edit')

  function toggleSidebar() {
    if (isDesktop) {
      setDesktopOpen((o) => {
        localStorage.setItem(SIDEBAR_KEY, o ? 'closed' : 'open')
        return !o
      })
    } else {
      setMobileOpen((o) => !o)
    }
  }

  const closeMobile = () => setMobileOpen(false)

  useEffect(() => {
    if (isDesktop || !mobileOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [isDesktop, mobileOpen])

  return (
    <div className={`shell ${open ? 'sidebar-open' : 'sidebar-closed'} ${isDesktop ? 'is-desktop' : 'is-mobile'}`}>
      <TopBar onMenu={toggleSidebar} menuExpanded={open} />
      <div className="shell-body">
        <aside
          id="sidebar"
          className="sidebar"
          aria-label="Sidebar"
          inert={!open}
        >
          <div className="sidebar-brand">
            <span className="brand-logo" aria-hidden="true">
              <Icon name="book" size={20} />
            </span>
            <span className="brand-name">Notebook</span>
          </div>
          <CreateMenu variant="drawer" onPick={closeMobile} />
          <MiniCalendar onPick={closeMobile} />
          <SidebarNav onNavigate={closeMobile} />
          <p className="sidebar-foot">Everything is stored on this device.</p>
        </aside>
        {!isDesktop && open && <div className="scrim" onClick={closeMobile} aria-hidden="true" />}
        <main className="main">
          <div className="main-inner">{children}</div>
        </main>
      </div>
      {!isDesktop && !onEditor && <CreateMenu variant="fab" />}
    </div>
  )
}

function TopBar({ onMenu, menuExpanded }: { onMenu: () => void; menuExpanded: boolean }) {
  const { theme, toggle } = useTheme()
  const { pathname } = useLocation()
  const section = pathname.startsWith('/todo') ? 'Todo' : 'Journal'
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <header className="topbar">
      <button
        type="button"
        className="icon-btn"
        onClick={onMenu}
        aria-label="Main menu"
        aria-controls="sidebar"
        aria-expanded={menuExpanded}
        title="Main menu"
      >
        <Icon name="menu" size={22} />
      </button>
      <Link to="/journal" className="brand">
        <span className="brand-logo" aria-hidden="true">
          <Icon name="book" size={20} />
        </span>
        <span className="brand-name">Notebook</span>
      </Link>
      <span className="topbar-section">{section}</span>
      <span className="topbar-spacer" />
      <button
        type="button"
        className="icon-btn theme-toggle"
        onClick={toggle}
        aria-label={`Switch to ${nextTheme} theme`}
        title={`Switch to ${nextTheme} theme`}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
      </button>
    </header>
  )
}

function SidebarNav({ onNavigate }: { onNavigate: () => void }) {
  const { entries } = useJournal()
  const { tasks } = useTodos()
  const now = useNow()
  const today = toISODate(now)
  const attention = tasks.filter((t) => !t.done && (t.dueDate === today || dueBucket(t, now) === 'overdue')).length
  const openTasks = tasks.filter((t) => !t.done).length

  return (
    <nav className="side-nav" aria-label="Sections">
      <NavLink to="/journal" className="side-nav-item" onClick={onNavigate}>
        <Icon name="book" />
        <span className="side-nav-label">Journal</span>
        <span className="side-nav-count">{entries.length || ''}</span>
      </NavLink>
      <NavLink to="/todo" className="side-nav-item" onClick={onNavigate}>
        <Icon name="task" />
        <span className="side-nav-label">Todo</span>
        {attention > 0 ? (
          <span className="side-nav-badge" aria-label={`${attention} due today or overdue`}>
            {attention}
          </span>
        ) : (
          <span className="side-nav-count">{openTasks || ''}</span>
        )}
      </NavLink>
    </nav>
  )
}
