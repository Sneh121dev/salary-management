type Amount = number | string | null | undefined

const DASH = '—'

function toNumber(value: Amount): number | null {
  if (value === null || value === undefined || value === '') return null
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? n : null
}

export function formatMoney(value: Amount, currency: string): string {
  const n = toNumber(value)
  if (n === null) return DASH
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)
}

export function formatCompactMoney(value: Amount, currency: string): string {
  const n = toNumber(value)
  if (n === null) return DASH
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(n)
}

export function formatNumber(value: Amount): string {
  const n = toNumber(value)
  return n === null ? DASH : new Intl.NumberFormat('en-US').format(n)
}

// ISO dates (YYYY-MM-DD) are formatted in UTC so they never shift a day.
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))
}
