import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EmployeesPage } from './EmployeesPage'
import { renderWithProviders } from '../test/render'
import { employeeFixture, lookupsFixture, mockApi, type MockApi } from '../test/mockApi'

let api: MockApi

beforeEach(() => {
  api = mockApi()
  api.on('GET', '/api/v1/lookups', () => ({ body: lookupsFixture }))
  api.on('GET', '/api/v1/employees', () => ({
    body: {
      data: [employeeFixture(), employeeFixture({ id: 2, full_name: 'John Smith', email: 'john@acme.example', country_code: 'US', country_name: 'United States', currency: 'USD', annual_salary: '120000.0' })],
      meta: { page: 1, per_page: 25, total: 2, total_pages: 1 },
    },
  }))
})

afterEach(() => vi.unstubAllGlobals())

const employeeRequests = () => api.calls.filter((c) => c.method === 'GET' && c.url.pathname === '/api/v1/employees')

describe('EmployeesPage', () => {
  it('lists employees with salary in local currency and the total count', async () => {
    renderWithProviders(<EmployeesPage />)

    const row = (await screen.findByText('Priya Sharma')).closest('tr')!
    expect(within(row).getByText('₹2,500,000')).toBeInTheDocument()
    expect(within(row).getByText('India')).toBeInTheDocument()
    expect(screen.getByText('$120,000')).toBeInTheDocument()
    expect(screen.getByText('2 employees')).toBeInTheDocument()
  })

  it('searches by name or email', async () => {
    renderWithProviders(<EmployeesPage />)
    await screen.findByText('Priya Sharma')

    await userEvent.type(screen.getByPlaceholderText(/search name or email/i), 'priya')

    await waitFor(() => expect(employeeRequests().at(-1)!.url.searchParams.get('q')).toBe('priya'))
  })

  it('sorts by salary when the column header is clicked, toggling direction', async () => {
    renderWithProviders(<EmployeesPage />)
    await screen.findByText('Priya Sharma')

    await userEvent.click(screen.getByRole('button', { name: /salary/i }))
    await waitFor(() => expect(employeeRequests().at(-1)!.url.searchParams.get('sort')).toBe('annual_salary'))
    expect(employeeRequests().at(-1)!.url.searchParams.get('direction')).toBe('asc')

    await userEvent.click(screen.getByRole('button', { name: /salary/i }))
    await waitFor(() => expect(employeeRequests().at(-1)!.url.searchParams.get('direction')).toBe('desc'))
  })

  it('validates required fields before creating an employee', async () => {
    renderWithProviders(<EmployeesPage />)
    await userEvent.click(await screen.findByRole('button', { name: /add employee/i }))

    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: /save/i }))

    expect(await within(dialog).findByText('Full name is required')).toBeInTheDocument()
    expect(within(dialog).getByText('Country is required')).toBeInTheDocument()
    expect(api.calls.some((c) => c.method === 'POST')).toBe(false)
  })

  it('shows server validation errors when editing fails', async () => {
    api.on('PATCH', /\/api\/v1\/employees\/1$/, () => ({ status: 422, body: { errors: { email: ['has already been taken'] } } }))
    renderWithProviders(<EmployeesPage />)

    const row = (await screen.findByText('Priya Sharma')).closest('tr')!
    await userEvent.click(within(row).getByRole('button', { name: /edit priya sharma/i }))

    const dialog = await screen.findByRole('dialog')
    const email = within(dialog).getByLabelText(/email/i)
    expect(email).toHaveValue('priya@acme.example')
    await userEvent.clear(email)
    await userEvent.type(email, 'john@acme.example')
    await userEvent.click(within(dialog).getByRole('button', { name: /save/i }))

    expect(await within(dialog).findByText('Email has already been taken')).toBeInTheDocument()
    const patch = api.calls.find((c) => c.method === 'PATCH')!
    expect(patch.body).toMatchObject({ employee: { email: 'john@acme.example', country_code: 'IN', annual_salary: 2500000 } })
  })

  it('deletes an employee after confirmation', async () => {
    api.on('DELETE', /\/api\/v1\/employees\/2$/, () => ({ status: 204 }))
    renderWithProviders(<EmployeesPage />)

    const row = (await screen.findByText('John Smith')).closest('tr')!
    await userEvent.click(within(row).getByRole('button', { name: /delete john smith/i }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/john smith/i)).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: /^delete$/i }))

    await waitFor(() => expect(api.calls.some((c) => c.method === 'DELETE')).toBe(true))
  })
})
