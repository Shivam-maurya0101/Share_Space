import { cn } from '@/utils/cn'

interface Props<T extends string> {
  value: T
  onChange: (value: T) => void
  items: { value: T; label: string }[]
}

export function Tabs<T extends string>({ value, onChange, items }: Props<T>) {
  return (
    <div role="tablist" className="flex flex-wrap gap-2">
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={value === item.value}
          className={cn(
            'border-2 border-ink px-3 py-1.5 text-sm font-semibold',
            value === item.value ? 'bg-ink text-paper' : 'bg-white hover:bg-cream',
          )}
          onClick={() => onChange(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}
