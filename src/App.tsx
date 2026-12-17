import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ToastProvider } from '@/context/ToastContext'
import { AuthLayout } from '@/layouts/AuthLayout'
import { DashboardLayout } from '@/layouts/DashboardLayout'
import { PublicLayout } from '@/layouts/PublicLayout'
import { roleHome } from '@/layouts/nav'
import { ProtectedRoute, RoleGate } from '@/routes/ProtectedRoute'
import { LandingPage } from '@/pages/LandingPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { StudentDashboard } from '@/pages/student/StudentDashboard'
import { ExplorePage } from '@/pages/student/ExplorePage'
import { ResourceDetailPage } from '@/pages/student/ResourceDetailPage'
import { MyBookingsPage } from '@/pages/student/MyBookingsPage'
import { BookingDetailPage } from '@/pages/student/BookingDetailPage'
import { WaitingListPage } from '@/pages/student/WaitingListPage'
import { ActivityPage } from '@/pages/student/ActivityPage'
import { ProfilePage } from '@/pages/student/ProfilePage'
import { CheckInPage } from '@/pages/checkin/CheckInPage'
import { OwnerDashboard } from '@/pages/owner/OwnerDashboard'
import { OwnerResourcesPage } from '@/pages/owner/OwnerResourcesPage'
import { ResourceFormPage } from '@/pages/owner/ResourceFormPage'
import { OwnerRequestsPage } from '@/pages/owner/OwnerRequestsPage'
import { OwnerBorrowingsPage } from '@/pages/owner/OwnerBorrowingsPage'
import { OwnerReturnsPage } from '@/pages/owner/OwnerReturnsPage'
import { OwnerHistoryPage } from '@/pages/owner/OwnerHistoryPage'
import {
  IncidentsPage,
  InspectionsPage,
  ManagerDashboard,
  RestrictedAccessPage,
  VerificationPage,
} from '@/pages/manager/ManagerPages'
import {
  AdminAnalyticsPage,
  AdminAuditPage,
  AdminCategoriesPage,
  AdminDashboard,
  AdminPoliciesPage,
  AdminResourcesPage,
  AdminUsersPage,
} from '@/pages/admin/AdminPages'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
})

function GuestRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div className="grid min-h-svh place-items-center font-display text-2xl">Loading session…</div>
  if (user) return <Navigate to={roleHome[user.role]} replace />
  return <Outlet />
}

function HybridLayout() {
  const { user, loading } = useAuth()
  if (loading) return <div className="grid min-h-svh place-items-center font-display text-2xl">Loading session…</div>
  return user ? <DashboardLayout /> : <PublicLayout />
}

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <p className="font-mono text-xs uppercase tracking-widest text-orange">404</p>
      <h1 className="mt-2 font-display text-4xl">This route is not on the campus map.</h1>
      <a href="/" className="mt-4 inline-block border-2 border-ink bg-cobalt px-4 py-2 font-semibold text-white">
        Back to SHARESPACE
      </a>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
              </Route>

              <Route element={<HybridLayout />}>
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/resources/:id" element={<ResourceDetailPage />} />
              </Route>

              <Route element={<GuestRoute />}>
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>
              </Route>

              <Route element={<ProtectedRoute />}>
                <Route path="/booking/:id" element={<BookingDetailPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/checkin" element={<CheckInPage />} />

                <Route element={<RoleGate roles={['student']} />}>
                  <Route path="/dashboard" element={<StudentDashboard />} />
                  <Route path="/my-bookings" element={<MyBookingsPage />} />
                  <Route path="/waiting-list" element={<WaitingListPage />} />
                  <Route path="/activity" element={<ActivityPage />} />
                </Route>

                <Route element={<RoleGate roles={['owner']} />}>
                  <Route path="/owner/dashboard" element={<OwnerDashboard />} />
                  <Route path="/owner/resources" element={<OwnerResourcesPage />} />
                  <Route path="/owner/resources/new" element={<ResourceFormPage />} />
                  <Route path="/owner/resources/:id/edit" element={<ResourceFormPage />} />
                  <Route path="/owner/requests" element={<OwnerRequestsPage />} />
                  <Route path="/owner/borrowings" element={<OwnerBorrowingsPage />} />
                  <Route path="/owner/returns" element={<OwnerReturnsPage />} />
                  <Route path="/owner/history" element={<OwnerHistoryPage />} />
                </Route>

                <Route element={<RoleGate roles={['manager']} />}>
                  <Route path="/manager" element={<ManagerDashboard />} />
                  <Route path="/manager/verification" element={<VerificationPage />} />
                  <Route path="/manager/access" element={<RestrictedAccessPage />} />
                  <Route path="/manager/incidents" element={<IncidentsPage />} />
                  <Route path="/manager/inspections" element={<InspectionsPage />} />
                </Route>

                <Route element={<RoleGate roles={['admin']} />}>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/resources" element={<AdminResourcesPage />} />
                  <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                  <Route path="/admin/policies" element={<AdminPoliciesPage />} />
                  <Route path="/admin/audit" element={<AdminAuditPage />} />
                  <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}
