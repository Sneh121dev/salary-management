export type FieldErrors = Record<string, string[]>

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: FieldErrors

  constructor(status: number, message: string, fieldErrors: FieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type QueryValue = string | number | undefined | null

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  params?: Record<string, QueryValue>
  body?: unknown
}

// Empty in development (Vite proxies /api) and when Rails serves the frontend.
const API_BASE = import.meta.env.VITE_API_URL ?? ''

export async function apiRequest<T>(path: string, { method = 'GET', params, body }: RequestOptions = {}): Promise<T> {
  const query = new URLSearchParams()
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.append(key, String(value))
  })
  const url = `${API_BASE}${path}${query.size ? `?${query}` : ''}`

  const response = await fetch(url, {
    method,
    headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 204) return null as T

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const fieldErrors: FieldErrors = payload?.errors ?? {}
    const message =
      payload?.error ?? (Object.keys(fieldErrors).length ? 'Please fix the highlighted fields' : `Request failed (${response.status})`)
    throw new ApiError(response.status, message, fieldErrors)
  }
  return payload as T
}
