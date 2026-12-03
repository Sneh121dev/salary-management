import { formatMoney, formatCompactMoney, formatDate } from './format'

describe('formatMoney', () => {
  it('formats an amount in its own currency without decimals', () => {
    expect(formatMoney(1234567.89, 'USD')).toBe('$1,234,568')
    expect(formatMoney('75000.0', 'EUR')).toBe('€75,000')
  })

  it('renders a dash for missing values', () => {
    expect(formatMoney(null, 'USD')).toBe('—')
  })
})

describe('formatCompactMoney', () => {
  it('abbreviates large amounts', () => {
    expect(formatCompactMoney(810837311, 'USD')).toBe('$810.8M')
  })
})

describe('formatDate', () => {
  it('formats an ISO date without timezone drift', () => {
    expect(formatDate('2024-04-01')).toBe('Apr 1, 2024')
  })
})
