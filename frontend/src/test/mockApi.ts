import type { Employee, Lookups } from '../api/types'

type Handler = (url: URL, init: RequestInit) => { status?: number; body?: unknown }

export interface MockApi {
  calls: { method: string; url: URL; body: unknown }[]
  on: (method: string, path: string | RegExp, handler: Handler) => void
}

// Minimal fetch router for component tests: register handlers per method + path.
export function mockApi(): MockApi {
  const routes: { method: string; path: string | RegExp; handler: Handler }[] = []
  const api: MockApi = {
    calls: [],
    on: (method, path, handler) => routes.unshift({ method, path, handler }),
  }

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string, init: RequestInit = {}) => {
      const url = new URL(input, 'http://localhost')
      const method = init.method ?? 'GET'
      api.calls.push({ method, url, body: init.body ? JSON.parse(String(init.body)) : undefined })
      const route = routes.find(
        (r) => r.method === method && (typeof r.path === 'string' ? r.path === url.pathname : r.path.test(url.pathname)),
      )
      if (!route) return new Response(JSON.stringify({ error: `No mock for ${method} ${url.pathname}` }), { status: 500 })
      const { status = 200, body } = route.handler(url, init)
      return new Response(status === 204 ? null : JSON.stringify(body ?? {}), { status })
    }),
  )
  return api
}

export const lookupsFixture: Lookups = {
  countries: [
    { code: 'IN', name: 'India', currency: 'INR', usd_rate: '0.012' },
    { code: 'US', name: 'United States', currency: 'USD', usd_rate: '1.0' },
  ],
  departments: ['Engineering', 'Sales'],
  job_titles: ['Account Executive', 'Software Engineer'],
  rates_version: '2026-01-01',
}

export function employeeFixture(overrides: Partial<Employee> = {}): Employee {
  return {
    id: 1,
    full_name: 'Priya Sharma',
    email: 'priya@acme.example',
    job_title: 'Software Engineer',
    department: 'Engineering',
    country_code: 'IN',
    country_name: 'India',
    currency: 'INR',
    annual_salary: '2500000.0',
    hire_date: '2023-04-01',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}
