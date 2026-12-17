import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { ApiError } from '@/services/api'

const schema = z
  .object({
    name: z.string().min(3, 'Enter your full name.'),
    email: z.string().email('Use a college email address.'),
    studentId: z.string().min(4, 'Enter your student ID.'),
    department: z.string().min(2, 'Select a department.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, {
    message: 'Passwords do not match.',
    path: ['confirm'],
  })

export function RegisterPage() {
  const { register } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    email: '',
    studentId: '',
    department: '',
    password: '',
    confirm: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const parsed = schema.safeParse(form)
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
      await register({
        name: form.name,
        email: form.email,
        studentId: form.studentId,
        department: form.department,
        password: form.password,
      })
      push({ tone: 'success', title: 'Account created', body: 'You are signed in as a student. Verification is pending.' })
      navigate('/dashboard')
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : 'Could not create the account.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-cobalt">New student</p>
      <h1 className="mt-2 font-display text-4xl">Register</h1>
      <form onSubmit={(event) => void submit(event)} className="mt-6 space-y-4">
        <Input label="Full name" name="name" value={form.name} error={errors.name} onChange={(event) => set('name', event.target.value)} />
        <Input
          label="College email"
          name="email"
          type="email"
          value={form.email}
          error={errors.email}
          onChange={(event) => set('email', event.target.value)}
        />
        <Input
          label="Student ID"
          name="studentId"
          value={form.studentId}
          error={errors.studentId}
          onChange={(event) => set('studentId', event.target.value)}
        />
        <Select
          label="Department"
          name="department"
          value={form.department}
          error={errors.department}
          placeholder="Select department"
          onChange={(event) => set('department', event.target.value)}
          options={[
            { value: 'Media Studies', label: 'Media Studies' },
            { value: 'Computer Science', label: 'Computer Science' },
            { value: 'Mechanical Engineering', label: 'Mechanical Engineering' },
            { value: 'Architecture', label: 'Architecture' },
          ]}
        />
        <Input
          label="Password"
          name="password"
          type="password"
          value={form.password}
          error={errors.password}
          onChange={(event) => set('password', event.target.value)}
        />
        <Input
          label="Confirm password"
          name="confirm"
          type="password"
          value={form.confirm}
          error={errors.confirm}
          onChange={(event) => set('confirm', event.target.value)}
        />
        {formError ? (
          <p role="alert" className="border-2 border-danger bg-white px-3 py-2 text-sm text-danger">
            {formError}
          </p>
        ) : null}
        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-4 text-sm">
        Already registered?{' '}
        <Link to="/login" className="font-semibold text-cobalt">
          Log in
        </Link>
      </p>
    </div>
  )
}
