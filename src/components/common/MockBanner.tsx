import { USE_MOCK } from '@/services/api'

export function MockBanner() {
  if (!USE_MOCK) return null
  return (
    <p className="border-b-2 border-ink bg-lime px-3 py-1.5 text-center font-mono text-[11px] uppercase tracking-widest">
      Mock campus service · data lives in this browser · not a live API
    </p>
  )
}
