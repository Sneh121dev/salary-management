import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from './client'
import type { Employee, EmployeeFilters, EmployeeInput, Lookups, Paginated } from './types'

export const employeeKeys = {
  all: ['employees'] as const,
  list: (filters: EmployeeFilters) => ['employees', 'list', filters] as const,
}

export function useEmployees(filters: EmployeeFilters) {
  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: () => apiRequest<Paginated<Employee>>('/api/v1/employees', { params: { ...filters } }),
    placeholderData: keepPreviousData,
  })
}

export function useLookups() {
  return useQuery({
    queryKey: ['lookups'],
    queryFn: () => apiRequest<Lookups>('/api/v1/lookups'),
    staleTime: 5 * 60_000,
  })
}

// Any change to employees can change lists, lookups and every insight figure.
function useInvalidateEmployeeData() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: employeeKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['lookups'] }),
      queryClient.invalidateQueries({ queryKey: ['insights'] }),
    ])
}

export function useSaveEmployee() {
  const invalidate = useInvalidateEmployeeData()
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: EmployeeInput }) =>
      apiRequest<{ data: Employee }>(id ? `/api/v1/employees/${id}` : '/api/v1/employees', {
        method: id ? 'PATCH' : 'POST',
        body: { employee: input },
      }).then((r) => r.data),
    onSuccess: invalidate,
  })
}

export function useDeleteEmployee() {
  const invalidate = useInvalidateEmployeeData()
  return useMutation({
    mutationFn: (id: number) => apiRequest<null>(`/api/v1/employees/${id}`, { method: 'DELETE' }),
    onSuccess: invalidate,
  })
}
