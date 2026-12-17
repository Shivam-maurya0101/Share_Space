import { useSyncExternalStore } from 'react'
import { getStore, getStoreVersion, subscribeStore } from '@/services/mockStore'
import type { AppStore } from '@/data/types'

function snapshot() {
  getStore()
  return getStoreVersion()
}

export function useMockStore(): AppStore {
  useSyncExternalStore(subscribeStore, snapshot, snapshot)
  return getStore()
}
