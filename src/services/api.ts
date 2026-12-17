/**
 * API boundary.
 *
 * When VITE_API_URL is unset, SHARESPACE uses the in-browser mock service
 * (localStorage). That is simulated behaviour, not a live campus backend.
 */
import axios from 'axios'
import { mockApi } from '@/services/mockApi'

export const USE_MOCK = !import.meta.env.VITE_API_URL

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 12000,
})

export const api = mockApi

export { ApiError } from '@/services/mockApi'
