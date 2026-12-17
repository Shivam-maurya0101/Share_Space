import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { roleHome } from '@/layouts/nav'
import { ApiError } from '@/services/api'
import { DEMO_PASSWORD } from '@/data/seed'

const schema = z.object({
  email: z.string().email('Use your college email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

const demos = [
  { email: 'maya.chen@riverside.edu', role: 'Student' },
  { email: 'priya.raman@riverside.edu', role: 'Owner' },
  { email: 'nina.voss@riverside.edu', role: 'Lab manager' },
  { email: 'admin@riverside.edu', role: 'Administrator' },
]

export function LoginPage() {
  const { login } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const parsed = schema.safeParse({ email, password })
    if (!parsed.success) {
      const next: Record<string, string> = {}
      parsed.error.issues.forEach((issue) => {
        next[String(issue.path[0])] = issue.message
      })
      setErrors(next)
      return
    }
    setErrors({})
    setLoading(true)
    setFormError('')
    try {
      const user = await login(email, password)
      if (!remember) sessionStorage.setItem('sharespace.ephemeral', '1')
      push({ tone: 'success', title: 'Signed in', body: `Welcome back, ${user.name}.` })
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/login' ? from : roleHome[user.role], { replace: true })
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Could not sign in.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-cobalt">Staff and student access</p>
      <h1 className="mt-2 font-display text-4xl">Log in</h1>
      <p className="mt-2 text-sm text-ink/70">Use your Riverside College email. Demo password for all seeded accounts: {DEMO_PASSWORD}.</p>
      <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4">
        <Input
          label="College email"
          name="email"
          type="email"
          autoComplete="username"
          value={email}
          error={errors.email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          error={errors.password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            Remember session
          </label>
          <button
            type="button"
            className="font-semibold text-cobalt"
            onClick={() =>
              push({
                tone: 'info',
                title: 'Password reset is not connected',
                body: 'This mock service cannot send mail. Use a demo account.',
              })
            }
          >
            Forgot password
          </button>
        </div>
        {formError ? (
          <p role="alert" className="border-2 border-danger bg-white px-3 py-2 text-sm text-danger">
            {formError}
          </p>
        ) : null}
        <Button type="submit" loading={loading} className="w-full">
          Login
        </Button>
      </form>
      <div className="mt-6 border-2 border-ink bg-cream p-3">
        <p className="font-mono text-[11px] uppercase tracking-widest">Demo accounts</p>
        <div className="mt-2 grid gap-2">
          {demos.map((demo) => (
            <button
              key={demo.email}
              type="button"
              className="flex justify-between border-2 border-ink bg-white px-2 py-1.5 text-left text-sm"
              onClick={() => {
                setEmail(demo.email)
                setPassword(DEMO_PASSWORD)
              }}
            >
              <span>{demo.email}</span>
              <span className="font-mono text-[11px] uppercase">{demo.role}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm">
        New to SHARESPACE?{' '}
        <Link to="/register" className="font-semibold text-cobalt">
          Create an account
        </Link>
      </p>
    </div>
  )
}
