import { createSeedStore } from '@/data/seed'
import type { AppStore } from '@/data/types'

const KEY = 'sharespace.mock.v1'

let memory: AppStore | null = null
let version = 0
const listeners = new Set<() => void>()

function canUseStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function isAppStore(value: unknown): value is AppStore {
  if (!value || typeof value !== 'object') return false
  const candidate = value as AppStore
  return (
    Array.isArray(candidate.users) &&
    Array.isArray(candidate.resources) &&
    Array.isArray(candidate.bookings) &&
    Array.isArray(candidate.waitlist) &&
    Array.isArray(candidate.conditionReports) &&
    Array.isArray(candidate.incidents) &&
    Array.isArray(candidate.notifications) &&
    Array.isArray(candidate.policies) &&
    Array.isArray(candidate.categories)
  )
}

export function getStore(): AppStore {
  if (memory) return memory
  if (canUseStorage()) {
    const raw = window.localStorage.getItem(KEY)
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw)
        if (isAppStore(parsed)) {
          memory = parsed
          return memory
        }
      } catch {
        /* fall through to seed */
      }
    }
  }
  memory = createSeedStore()
  persist()
  return memory
}

export function persist() {
  if (!memory) return
  version += 1
  if (canUseStorage()) {
    window.localStorage.setItem(KEY, JSON.stringify(memory))
  }
  listeners.forEach((fn) => fn())
}

export function getStoreVersion() {
  return version
}

export function mutateStore(recipe: (store: AppStore) => void) {
  const store = getStore()
  recipe(store)
  persist()
  return store
}

export function resetStore() {
  memory = createSeedStore()
  persist()
  return memory
}

export function clearMemory() {
  memory = null
}

export function subscribeStore(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}

export function delay(ms = 420) {
  if (import.meta.env.MODE === 'test') return Promise.resolve()
  return new Promise((resolve) => setTimeout(resolve, ms))
}
