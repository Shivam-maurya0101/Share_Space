import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'

export interface FilterState {
  q: string
  category: string
  availability: string
  location: string
  type: string
  sort: string
  date: string
}

interface Props {
  value: FilterState
  onChange: (next: FilterState) => void
  locations: string[]
  types: string[]
}

export function ResourceFilters({ value, onChange, locations, types }: Props) {
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch })

  return (
    <div className="border-2 border-ink bg-white p-4 shadow-hard">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        <Input
          label="Search"
          name="q"
          placeholder="Camera, lab, seminar…"
          value={value.q}
          onChange={(event) => set({ q: event.target.value })}
        />
        <Select
          label="Category"
          name="category"
          value={value.category}
          onChange={(event) => set({ category: event.target.value })}
          placeholder="All categories"
          options={[
            { value: 'equipment', label: 'Equipment' },
            { value: 'laboratory', label: 'Laboratories' },
            { value: 'space', label: 'Spaces' },
          ]}
        />
        <Select
          label="Availability"
          name="availability"
          value={value.availability}
          onChange={(event) => set({ availability: event.target.value })}
          placeholder="Any status"
          options={[
            { value: 'available', label: 'Available now' },
            { value: 'in_use', label: 'Currently on loan' },
          ]}
        />
        <Select
          label="Campus zone"
          name="location"
          value={value.location}
          onChange={(event) => set({ location: event.target.value })}
          placeholder="All locations"
          options={locations.map((item) => ({ value: item, label: item }))}
        />
        <Select
          label="Resource type"
          name="type"
          value={value.type}
          onChange={(event) => set({ type: event.target.value })}
          placeholder="All types"
          options={types.map((item) => ({ value: item, label: item }))}
        />
        <Select
          label="Sort"
          name="sort"
          value={value.sort}
          onChange={(event) => set({ sort: event.target.value })}
          options={[
            { value: 'name', label: 'Name' },
            { value: 'location', label: 'Location' },
            { value: 'status', label: 'Availability' },
          ]}
        />
        <Input
          label="Date with an open slot"
          name="date"
          type="date"
          value={value.date}
          onChange={(event) => set({ date: event.target.value })}
        />
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-3"
        onClick={() =>
          onChange({
            q: '',
            category: '',
            availability: '',
            location: '',
            type: '',
            sort: 'name',
            date: '',
          })
        }
      >
        Clear filters
      </Button>
    </div>
  )
}
