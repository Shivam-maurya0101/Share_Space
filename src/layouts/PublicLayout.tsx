import { Link, NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { MockBanner } from '@/components/common/MockBanner'
import { useAuth } from '@/context/AuthContext'
import { roleHome } from '@/layouts/nav'

const links = [
  { to: '/explore', label: 'Explore Resources' },
  { to: '/#how-it-works', label: 'How It Works' },
  { to: '/#about', label: 'About' },
]

export function PublicLayout() {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-svh bg-paper">
      <MockBanner />
      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-6 md:flex">
            {links.map((link) => (
              <a key={link.label} href={link.to} className="text-sm font-semibold text-ink hover:text-cobalt">
                {link.label}
              </a>
            ))}
            {user ? (
              <Link
                to={roleHome[user.role]}
                className="border-2 border-ink bg-cobalt px-3 py-2 text-sm font-semibold text-white shadow-hard"
              >
                Open console
              </Link>
            ) : (
              <>
                <NavLink to="/login" className="text-sm font-semibold">
                  Login
                </NavLink>
                <NavLink
                  to="/register"
                  className="border-2 border-ink bg-ink px-3 py-2 text-sm font-semibold text-paper shadow-hard"
                >
                  Get Started
                </NavLink>
              </>
            )}
          </nav>
          <button
            type="button"
            className="border-2 border-ink bg-white p-2 md:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>
      {open ? (
        <div className="fixed inset-0 z-50 bg-paper p-4 md:hidden">
          <div className="mb-6 flex justify-between">
            <Logo />
            <button type="button" className="border-2 border-ink p-2" aria-label="Close menu" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex flex-col gap-4 text-lg font-semibold">
            {links.map((link) => (
              <a key={link.label} href={link.to} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <Link to="/login" onClick={() => setOpen(false)}>
              Login
            </Link>
            <Link to="/register" onClick={() => setOpen(false)}>
              Get Started
            </Link>
          </div>
        </div>
      ) : null}
      <Outlet />
      <footer id="about" className="border-t-2 border-ink bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
          <div>
            <p className="font-display text-2xl">SHARESPACE</p>
            <p className="mt-2 text-sm text-paper/70">
              Riverside College’s controlled sharing layer for equipment, laboratories, and rooms.
            </p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-lime">About</p>
            <p className="mt-2 text-sm text-paper/80">Built for a single campus first. Accountability stays with owners and lab managers.</p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-lime">Policies</p>
            <p className="mt-2 text-sm text-paper/80">Condition reports, deposits, and restricted-lab training are enforced before handover.</p>
          </div>
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-lime">Support</p>
            <p className="mt-2 text-sm text-paper/80">
              Contact Academic Services · sharespace@riverside.edu
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
