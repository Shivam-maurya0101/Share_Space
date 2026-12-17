import { describe, expect, it } from 'vitest'
import { clearMemory, getStore, resetStore } from '@/services/mockStore'

describe('localStorage store', () => {
  it('reseeds when stored JSON is corrupt', () => {
    localStorage.setItem('sharespace.mock.v1', '{not-json')
    clearMemory()
    const store = getStore()
    expect(store.resources.length).toBeGreaterThan(0)
    expect(store.users.some((item) => item.email === 'maya.chen@riverside.edu')).toBe(true)
  })

  it('reseeds when stored JSON is the wrong shape', () => {
    localStorage.setItem('sharespace.mock.v1', JSON.stringify({ hello: 'nope' }))
    clearMemory()
    expect(getStore().bookings).toBeInstanceOf(Array)
  })

  it('resetStore restores the seeded catalogue', () => {
    getStore().resources.splice(0, getStore().resources.length)
    resetStore()
    expect(getStore().resources.length).toBeGreaterThan(0)
  })
})
