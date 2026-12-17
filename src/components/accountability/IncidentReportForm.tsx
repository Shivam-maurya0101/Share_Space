import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { ImageUploader } from '@/components/accountability/ImageUploader'
import type { IncidentSeverity } from '@/data/types'

interface Props {
  onSubmit: (input: {
    title: string
    description: string
    severity: IncidentSeverity
    photos: string[]
  }) => Promise<void>
}

export function IncidentReportForm({ onSubmit }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [severity, setSeverity] = useState<IncidentSeverity>('medium')
  const [photos, setPhotos] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit() {
    if (title.trim().length < 4 || description.trim().length < 10) {
      setError('Add a clear title and a short description.')
      return
    }
    setError('')
    setLoading(true)
    try {
      await onSubmit({ title, description, severity, photos })
      setTitle('')
      setDescription('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <Input label="Title" name="title" value={title} onChange={(event) => setTitle(event.target.value)} />
      <Select
        label="Severity"
        name="severity"
        value={severity}
        onChange={(event) => setSeverity(event.target.value as IncidentSeverity)}
        options={[
          { value: 'low', label: 'Low' },
          { value: 'medium', label: 'Medium' },
          { value: 'high', label: 'High — safety or loss' },
        ]}
      />
      <Textarea
        label="What happened"
        name="description"
        value={description}
        error={error}
        onChange={(event) => setDescription(event.target.value)}
      />
      <ImageUploader label="Evidence" onChange={setPhotos} />
      <Button variant="danger" loading={loading} onClick={() => void submit()}>
        File incident
      </Button>
    </div>
  )
}
