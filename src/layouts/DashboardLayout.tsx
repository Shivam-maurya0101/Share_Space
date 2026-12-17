import { useMemo, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, Menu, Search } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { MockBanner } from '@/components/common/MockBanner'
import { Drawer } from '@/components/ui/Drawer'
import { useAuth } from '@/context/AuthContext'
import { useMockStore } from '@/hooks/useMockStore'
import { roleLabel, roleNav } from '@/layouts/nav'
import { mutateStore } from '@/services/mockStore'
import { cn } from '@/utils/cn'

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const [drawer, setDrawer] = useState(false)
  const [notesOpen, setNotesOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const store = useMockStore()

  const items = user ? roleNav[user.role] : []
  const notifications = useMemo(() => {
    if (!user) return []
    return store.notifications.filter((item) => item.userId === user.id)
  }, [user, store.notifications])

  const unread = notifications.filter((item) => !item.read).length

  function searchSubmit(event: FormEvent) {
    event.preventDefault()
    navigate(`/explore?q=${encodeURIComponent(query)}`)
  }

  const nav = (
    <nav className="space-y-1">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={() => setDrawer(false)}
          className={({ isActive }) =>
            cn(
              'block border-2 px-3 py-2 text-sm font-semibold',
              isActive ? 'border-ink bg-lime text-ink' : 'border-transparent hover:border-ink hover:bg-white',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-svh bg-paper">
      <MockBanner />
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b-2 border-ink bg-paper px-3 py-2 lg:px-5">
        <button
          type="button"
          className="border-2 border-ink bg-white p-2 lg:hidden"
          aria-label="Open navigation"
          onClick={() => setDrawer(true)}
        >
          <Menu className="h-5 w-5" />
        </button>
        <Logo compact />
        <form onSubmit={searchSubmit} className="relative hidden flex-1 md:block">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-ink/40" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search campus resources"
            className="h-10 w-full border-2 border-ink bg-white pr-3 pl-9 text-sm"
            aria-label="Global search"
          />
        </form>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden border-2 border-ink bg-white px-2 py-1 font-mono text-[11px] uppercase tracking-widest sm:inline">
            {user ? roleLabel[user.role] : ''}
          </span>
          <button
            type="button"
            className="relative border-2 border-ink bg-white p-2"
            aria-label="Notifications"
            onClick={() => setNotesOpen((value) => !value)}
          >
            <Bell className="h-4 w-4" />
            {unread ? (
              <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center bg-orange px-1 font-mono text-[10px] text-white">
                {unread}
              </span>
            ) : null}
          </button>
          <div className="hidden items-center gap-2 border-2 border-ink bg-white px-2 py-1 sm:flex">
            <span className="text-sm font-semibold">{user?.name}</span>
            <button type="button" className="text-xs font-semibold text-cobalt" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      {notesOpen ? (
        <div className="absolute right-3 z-40 mt-1 w-[min(100%-1.5rem,22rem)] border-2 border-ink bg-white shadow-hard">
          <div className="border-b-2 border-ink px-3 py-2 font-display">Notifications</div>
          <ul className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <li className="px-3 py-6 text-sm text-ink/60">No notices yet.</li>
            ) : (
              notifications.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.href}
                    className="block border-b border-line px-3 py-3 text-sm hover:bg-cream"
                    onClick={() => {
                      mutateStore((store) => {
                        const found = store.notifications.find((entry) => entry.id === item.id)
                        if (found) found.read = true
                      })
                      setNotesOpen(false)
                    }}
                  >
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-xs text-ink/70">{item.body}</p>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}

      <div className="lg:grid lg:grid-cols-[16rem_1fr]">
        <aside className="hidden min-h-[calc(100svh-3.25rem)] border-r-2 border-ink bg-cream p-3 lg:block">
          {nav}
        </aside>
        <main className="px-3 py-5 sm:px-6">
          <form onSubmit={searchSubmit} className="relative mb-4 md:hidden">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-ink/40" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search campus resources"
              className="h-10 w-full border-2 border-ink bg-white pr-3 pl-9 text-sm"
              aria-label="Search resources"
            />
          </form>
          <Outlet />
        </main>
      </div>

      <Drawer open={drawer} title="Navigate" onClose={() => setDrawer(false)}>
        {nav}
        <button type="button" className="mt-6 text-sm font-semibold" onClick={logout}>
          Sign out
        </button>
      </Drawer>
    </div>
  )
}
