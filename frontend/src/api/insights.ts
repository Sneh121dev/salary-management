import { useQuery } from '@tanstack/react-query'
import { apiRequest } from './client'
import type { CountryInsight, DepartmentInsight, JobTitleInsight, Overview } from './types'

const get = <T>(path: string) => apiRequest<{ data: T }>(path).then((r) => r.data)

export function useOverview() {
  return useQuery({ queryKey: ['insights', 'overview'], queryFn: () => get<Overview>('/api/v1/insights/overview') })
}

export function useCountryInsights() {
  return useQuery({
    queryKey: ['insights', 'countries'],
    queryFn: () => get<CountryInsight[]>('/api/v1/insights/countries'),
  })
}

export function useJobTitleInsights(countryCode: string | null) {
  return useQuery({
    queryKey: ['insights', 'job_titles', countryCode],
    queryFn: () => get<JobTitleInsight[]>(`/api/v1/insights/countries/${countryCode}/job_titles`),
    enabled: Boolean(countryCode),
  })
}

export function useDepartmentInsights() {
  return useQuery({
    queryKey: ['insights', 'departments'],
    queryFn: () => get<DepartmentInsight[]>('/api/v1/insights/departments'),
  })
}
