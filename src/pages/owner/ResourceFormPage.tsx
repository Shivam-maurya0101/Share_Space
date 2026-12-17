import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'
import { Breadcrumbs } from '@/layouts/Breadcrumbs'
import { api } from '@/services/api'
import type { Resource, ResourceCategory } from '@/data/types'

const schema = z.object({
  name: z.string().min(3),
  category: z.enum(['equipment', 'laboratory', 'space']),
  type: z.string().min(2),
  description: z.string().min(12),
  location: z.string().min(2),
  building: z.string().min(2),
  campusZone: z.string().min(2),
  usageInstructions: z.string().min(8),
  eligibilityText: z.string().min(2),
  trainingText: z.string(),
  bookingDurationHours: z.coerce.number().min(1),
  deposit: z.coerce.number().optional(),
})

const empty = {
  name: '',
  category: 'equipment' as ResourceCategory,
  type: '',
  description: '',
  location: '',
  building: '',
  campusZone: 'Campus Core',
  usageInstructions: '',
  eligibilityText: 'Enrolled student',
  trainingText: '',
  bookingDurationHours: '2',
  deposit: '',
  image: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=1400&q=80',
}

export function ResourceFormPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { push } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!id) return
    void api.getResource(id).then((resource) => {
      setForm({
        name: resource.name,
        category: resource.category,
        type: resource.type,
        description: resource.description,
        location: resource.location,
        building: resource.building,
        campusZone: resource.campusZone,
        usageInstructions: resource.usageInstructions,
        eligibilityText: resource.eligibility.join(', '),
        trainingText: resource.trainingRequired.join(', '),
        bookingDurationHours: String(resource.bookingDurationHours),
        deposit: resource.deposit ? String(resource.deposit) : '',
        image: resource.images[0],
      })
    })
  }, [id])

  function set(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!user) return
    const parsed = schema.safeParse({
      ...form,
      bookingDurationHours: form.bookingDurationHours,
      deposit: form.deposit || undefined,
    })
    if (!parsed.success) {
      const next: Record<string, string> = {}
      parsed.error.issues.forEach((issue) => {
        next[String(issue.path[0])] = issue.message
      })
      setErrors(next)
      return
    }
    setLoading(true)
    const payload: Omit<Resource, 'id' | 'recentlyViewedBy' | 'status'> = {
      name: parsed.data.name,
      category: parsed.data.category,
      type: parsed.data.type,
      description: parsed.data.description,
      location: parsed.data.location,
      building: parsed.data.building,
      campusZone: parsed.data.campusZone,
      ownerId: user.id,
      ownerName: user.name,
      department: user.department,
      images: [form.image],
      specs: { Type: parsed.data.type },
      eligibility: parsed.data.eligibilityText.split(',').map((item) => item.trim()),
      trainingRequired: parsed.data.trainingText
        ? parsed.data.trainingText.split(',').map((item) => item.trim())
        : [],
      usageInstructions: parsed.data.usageInstructions,
      deposit: parsed.data.deposit,
      restricted: parsed.data.category === 'laboratory',
      bookingDurationHours: parsed.data.bookingDurationHours,
      capacity: 1,
    }
    try {
      if (id) {
        await api.updateResource(id, payload)
        push({ tone: 'success', title: 'Resource updated' })
      } else {
        await api.createResource(payload)
        push({ tone: 'success', title: 'Resource created' })
      }
      navigate('/owner/resources')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl">
      <Breadcrumbs
        items={[
          { label: 'My resources', to: '/owner/resources' },
          { label: id ? 'Edit' : 'Add resource' },
        ]}
      />
      <h1 className="font-display text-4xl">{id ? 'Edit resource' : 'Add resource'}</h1>
      <form onSubmit={(event) => void submit(event)} className="mt-5 space-y-4 border-2 border-ink bg-white p-4">
        <Input label="Resource name" name="name" value={form.name} error={errors.name} onChange={(event) => set('name', event.target.value)} />
        <Select
          label="Category"
          name="category"
          value={form.category}
          onChange={(event) => set('category', event.target.value)}
          options={[
            { value: 'equipment', label: 'Equipment' },
            { value: 'laboratory', label: 'Laboratory' },
            { value: 'space', label: 'Space' },
          ]}
        />
        <Input label="Type" name="type" value={form.type} error={errors.type} onChange={(event) => set('type', event.target.value)} />
        <Textarea
          label="Description"
          name="description"
          value={form.description}
          error={errors.description}
          onChange={(event) => set('description', event.target.value)}
        />
        <Input label="Location" name="location" value={form.location} onChange={(event) => set('location', event.target.value)} />
        <Input label="Building" name="building" value={form.building} onChange={(event) => set('building', event.target.value)} />
        <Input
          label="Photograph URL"
          name="image"
          value={form.image}
          hint="Mock service stores a URL, not a campus DAM upload."
          onChange={(event) => set('image', event.target.value)}
        />
        <Input
          label="Booking duration (hours)"
          name="bookingDurationHours"
          type="number"
          value={form.bookingDurationHours}
          onChange={(event) => set('bookingDurationHours', event.target.value)}
        />
        <Input
          label="Eligibility (comma separated)"
          name="eligibilityText"
          value={form.eligibilityText}
          onChange={(event) => set('eligibilityText', event.target.value)}
        />
        <Input
          label="Training requirements"
          name="trainingText"
          value={form.trainingText}
          onChange={(event) => set('trainingText', event.target.value)}
        />
        <Textarea
          label="Usage instructions"
          name="usageInstructions"
          value={form.usageInstructions}
          onChange={(event) => set('usageInstructions', event.target.value)}
        />
        <Input
          label="Deposit (optional, INR)"
          name="deposit"
          type="number"
          value={form.deposit}
          onChange={(event) => set('deposit', event.target.value)}
        />
        <Button type="submit" loading={loading}>
          {id ? 'Save changes' : 'Create listing'}
        </Button>
      </form>
    </div>
  )
}
