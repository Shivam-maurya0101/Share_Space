import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { Role } from '@/data/types'
import { DashboardLayout } from '@/layouts/DashboardLayout'

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <div className="grid min-h-svh place-items-center font-display text-2xl">Loading session…</div>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <DashboardLayout />
}

export function RoleGate({ roles }: { roles: Role[] }) {
  const { user } = useAuth()
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="border-2 border-ink bg-white p-6">
        <p className="font-mono text-xs uppercase tracking-widest text-danger">Permission denied</p>
        <h1 className="mt-2 font-display text-3xl">This desk is not on your role.</h1>
        <p className="mt-2 text-sm text-ink/70">
          SHARESPACE only shows tools you are authorised to use. Open the login page and use a matching demo account if you are reviewing the product.
        </p>
      </div>
    )
  }
  return <Outlet />
}
