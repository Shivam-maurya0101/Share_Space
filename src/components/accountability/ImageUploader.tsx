import { useState } from 'react'
import { Button } from '@/components/ui/Button'

export function ImageUploader({
  label,
  onChange,
}: {
  label: string
  onChange: (urls: string[]) => void
}) {
  const [previews, setPreviews] = useState<string[]>([])

  function handle(files: FileList | null) {
    if (!files) return
    const next: string[] = []
    Array.from(files).forEach((file) => {
      const reader = new FileReader()
      reader.onload = () => {
        next.push(String(reader.result))
        if (next.length === files.length) {
          const merged = [...previews, ...next].slice(0, 6)
          setPreviews(merged)
          onChange(merged)
        }
      }
      reader.readAsDataURL(file)
    })
  }

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold">{label}</p>
      <div className="border-2 border-dashed border-ink bg-white p-4">
        <input
          type="file"
          accept="image/*"
          multiple
          className="text-sm"
          onChange={(event) => handle(event.target.files)}
        />
        <p className="mt-1 text-xs text-ink/60">Up to six photographs. Stored locally in this mock session.</p>
        {previews.length ? (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {previews.map((src) => (
              <img key={src.slice(0, 24)} src={src} alt="Condition preview" className="h-20 w-full object-cover border-2 border-ink" />
            ))}
          </div>
        ) : null}
        {previews.length ? (
          <Button
            variant="ghost"
            size="sm"
            className="mt-3"
            onClick={() => {
              setPreviews([])
              onChange([])
            }}
          >
            Clear photographs
          </Button>
        ) : null}
      </div>
    </div>
  )
}
