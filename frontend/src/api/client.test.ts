import { ApiError, apiRequest } from './client'

function mockFetch(status: number, body?: unknown) {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { 'Content-Type': 'application/json' },
    }),
  )
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('apiRequest', () => {
  it('returns parsed JSON on success', async () => {
    mockFetch(200, { data: [1, 2] })
    await expect(apiRequest('/api/v1/employees')).resolves.toEqual({ data: [1, 2] })
  })

  it('appends query params, skipping empty values', async () => {
    const fetchMock = mockFetch(200, {})
    await apiRequest('/api/v1/employees', { params: { q: 'ana', country: '', page: 2, sort: undefined } })
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/employees?q=ana&page=2')
  })

  it('sends a JSON body', async () => {
    const fetchMock = mockFetch(201, { data: {} })
    await apiRequest('/api/v1/employees', { method: 'POST', body: { employee: { full_name: 'A' } } })
    const init = fetchMock.mock.calls[0][1] as RequestInit
    expect(init.method).toBe('POST')
    expect(init.body).toBe('{"employee":{"full_name":"A"}}')
  })

  it('resolves to null for 204 No Content', async () => {
    mockFetch(204)
    await expect(apiRequest('/api/v1/employees/1', { method: 'DELETE' })).resolves.toBeNull()
  })

  it('throws ApiError with field errors on 422', async () => {
    mockFetch(422, { errors: { email: ['is invalid'] } })
    const error = await apiRequest('/x').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 422, fieldErrors: { email: ['is invalid'] } })
  })

  it('throws ApiError with the server message otherwise', async () => {
    mockFetch(404, { error: 'Employee not found' })
    await expect(apiRequest('/x')).rejects.toThrow('Employee not found')
  })
})
