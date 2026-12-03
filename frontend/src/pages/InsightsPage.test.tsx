import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InsightsPage } from './InsightsPage'
import { renderWithProviders } from '../test/render'
import { mockApi, type MockApi } from '../test/mockApi'

let api: MockApi

const stats = (min: number, max: number, avg: number, median: number) => ({
  min_salary: min, max_salary: max, average_salary: avg, median_salary: median,
})

beforeEach(() => {
  api = mockApi()
  api.on('GET', '/api/v1/insights/overview', () => ({
    body: { data: { headcount: 10000, countries: 12, departments: 8, total_payroll_usd: 810837311, average_salary_usd: 81083.73, median_salary_usd: 70000, rates_version: '2026-01-01' } },
  }))
  api.on('GET', '/api/v1/insights/countries', () => ({
    body: { data: [
      { country_code: 'US', country_name: 'United States', currency: 'USD', headcount: 3081, ...stats(42000, 240000, 112308, 105500), average_salary_usd: 112308, total_payroll_usd: 346021500 },
      { country_code: 'IN', country_name: 'India', currency: 'INR', headcount: 1930, ...stats(984500, 5560000, 2635173, 2520000), average_salary_usd: 31622, total_payroll_usd: 61030626 },
    ] },
  }))
  api.on('GET', /\/insights\/countries\/US\/job_titles$/, () => ({
    body: { data: [{ job_title: 'Staff Engineer', headcount: 40, currency: 'USD', ...stats(180000, 240000, 210000, 209000) }] },
  }))
  api.on('GET', /\/insights\/countries\/IN\/job_titles$/, () => ({
    body: { data: [{ job_title: 'Recruiter', headcount: 25, currency: 'INR', ...stats(1500000, 2700000, 2100000, 2050000) }] },
  }))
  api.on('GET', '/api/v1/insights/departments', () => ({
    body: { data: [{ department: 'Engineering', headcount: 3000, average_salary_usd: 120000, total_payroll_usd: 360000000 }] },
  }))
})

afterEach(() => vi.unstubAllGlobals())

describe('InsightsPage', () => {
  it('shows organisation-wide headline figures in USD', async () => {
    renderWithProviders(<InsightsPage />)

    const headcount = await screen.findByRole('region', { name: 'Headcount' })
    expect(await within(headcount).findByText('10,000')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Total annual payroll' })).getByText('$810.8M')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Median salary' })).getByText('$70,000')).toBeInTheDocument()
    expect(screen.getByText(/fixed exchange rates \(2026-01-01\)/i)).toBeInTheDocument()
  })

  it('lists salary ranges per country in local currency', async () => {
    renderWithProviders(<InsightsPage />)

    const table = await screen.findByRole('table', { name: /salary by country/i })
    const india = within(table).getByText('India').closest('tr')!
    expect(within(india).getByText('₹984,500')).toBeInTheDocument()
    expect(within(india).getByText('₹2,520,000')).toBeInTheDocument()
    expect(within(india).getByText('1,930')).toBeInTheDocument()
  })

  it('breaks pay down by job title for the largest country, then for a chosen one', async () => {
    renderWithProviders(<InsightsPage />)

    const jobTable = await screen.findByRole('table', { name: /salary by job title/i })
    expect(await within(jobTable).findByText('Staff Engineer')).toBeInTheDocument()
    expect(within(jobTable).getByText('$209,000')).toBeInTheDocument()

    const countryTable = screen.getByRole('table', { name: /salary by country/i })
    await userEvent.click(within(countryTable).getByRole('button', { name: /job titles in india/i }))

    await waitFor(() => expect(within(jobTable).getByText('Recruiter')).toBeInTheDocument())
    expect(within(jobTable).getByText('₹2,050,000')).toBeInTheDocument()
  })

  it('shows department headcount and average pay', async () => {
    renderWithProviders(<InsightsPage />)

    const table = await screen.findByRole('table', { name: /departments/i })
    const row = (await within(table).findByText('Engineering')).closest('tr')!
    expect(within(row).getByText('3,000')).toBeInTheDocument()
    expect(within(row).getByText('$120,000')).toBeInTheDocument()
  })
})
