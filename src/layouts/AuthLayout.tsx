import { Outlet } from 'react-router-dom'
import { Logo } from '@/components/common/Logo'

export function AuthLayout() {
  return (
    <div className="min-h-svh bg-paper">
      <div className="grid min-h-svh lg:grid-cols-2">
        <div className="relative hidden border-r-2 border-ink lg:block">
          <img
            src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1400&q=80"
            alt="Students working at electronics benches"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-ink/40" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-lime">Riverside College</p>
            <p className="mt-2 font-display text-4xl">Sign in to move equipment, not emails.</p>
          </div>
        </div>
        <div className="flex flex-col px-4 py-6 sm:px-10">
          <Logo />
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  )
}
