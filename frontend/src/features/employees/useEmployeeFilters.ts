import { useSearchParams } from 'react-router-dom'
import type { EmployeeFilters, SortDirection, SortField } from '../../api/types'

const SORT_FIELDS: SortField[] = ['full_name', 'annual_salary', 'hire_date']

// Filters live in the URL so a filtered list can be bookmarked or shared.
export function useEmployeeFilters() {
  const [params, setParams] = useSearchParams()

  const sort = SORT_FIELDS.find((f) => f === params.get('sort')) ?? 'full_name'
  const filters: EmployeeFilters = {
    q: params.get('q') ?? '',
    country: params.get('country') ?? '',
    department: params.get('department') ?? '',
    job_title: params.get('job_title') ?? '',
    sort,
    direction: (params.get('direction') === 'desc' ? 'desc' : 'asc') as SortDirection,
    page: Math.max(Number(params.get('page')) || 1, 1),
    per_page: 25,
  }

  function update(changes: Partial<EmployeeFilters>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        Object.entries(changes).forEach(([key, value]) => {
          if (value === undefined || value === null || value === '') next.delete(key)
          else next.set(key, String(value))
        })
        // Any change other than paging starts again from the first page.
        if (!('page' in changes)) next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  function toggleSort(field: SortField) {
    const direction: SortDirection = filters.sort === field && filters.direction === 'asc' ? 'desc' : 'asc'
    update({ sort: field, direction })
  }

  return { filters, update, toggleSort }
}
