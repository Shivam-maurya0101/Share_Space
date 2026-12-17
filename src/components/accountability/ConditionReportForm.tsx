import { useState } from 'react'
import { ImageUploader } from '@/components/accountability/ImageUploader'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import type { ConditionReport } from '@/data/types'

interface Props {
  stage: ConditionReport['stage']
  onSubmit: (input: { notes: string; photos: string[]; rating: ConditionReport['rating'] }) => Promise<void>
}

export function ConditionReportForm({ stage, onSubmit }: Props) {
  const [notes, setNotes] = useState('')
  const [rating, setRating] = useState<ConditionReport['rating']>('good')
  const [photos, setPhotos] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit() {
    if (notes.trim().length < 8) {
      setError('Describe the condition in at least a short sentence.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await onSubmit({ notes, photos, rating })
      setNotes('')
      setPhotos([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3 border-2 border-ink bg-white p-4">
      <p className="font-mono text-xs uppercase tracking-widest text-ink/50">
        {stage === 'before' ? 'Before-use condition' : 'Final condition'}
      </p>
      <Select
        label="Condition rating"
        name="rating"
        value={rating}
        onChange={(event) => setRating(event.target.value as ConditionReport['rating'])}
        options={[
          { value: 'excellent', label: 'Excellent' },
          { value: 'good', label: 'Good' },
          { value: 'fair', label: 'Fair — note wear' },
          { value: 'damaged', label: 'Damaged' },
        ]}
      />
      <Textarea
        label="Notes"
        name="notes"
        value={notes}
        error={error}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="Battery levels, marks, missing accessories…"
      />
      <ImageUploader label="Photographs" onChange={setPhotos} />
      <Button loading={loading} onClick={() => void submit()}>
        Submit report
      </Button>
    </div>
  )
}
