export interface Employee {
  id: number
  full_name: string
  email: string
  job_title: string
  department: string
  country_code: string
  country_name: string | null
  currency: string
  annual_salary: string
  hire_date: string
  created_at: string
  updated_at: string
}

export interface EmployeeInput {
  full_name: string
  email: string
  job_title: string
  department: string
  country_code: string
  annual_salary: number | string
  hire_date: string
}

export interface PageMeta {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export interface Paginated<T> {
  data: T[]
  meta: PageMeta
}

export type SortField = 'full_name' | 'annual_salary' | 'hire_date'
export type SortDirection = 'asc' | 'desc'

export interface EmployeeFilters {
  q?: string
  country?: string
  department?: string
  job_title?: string
  sort?: SortField
  direction?: SortDirection
  page?: number
  per_page?: number
}

export interface Country {
  code: string
  name: string
  currency: string
  usd_rate: string
}

export interface Lookups {
  countries: Country[]
  departments: string[]
  job_titles: string[]
  rates_version: string
}

export interface Overview {
  headcount: number
  countries: number
  departments: number
  total_payroll_usd: number
  average_salary_usd: number | null
  median_salary_usd: number | null
  rates_version: string
}

export interface SalaryStats {
  headcount: number
  min_salary: number
  max_salary: number
  average_salary: number
  median_salary: number
}

export interface CountryInsight extends SalaryStats {
  country_code: string
  country_name: string
  currency: string
  average_salary_usd: number
  total_payroll_usd: number
}

export interface JobTitleInsight extends SalaryStats {
  job_title: string
  currency: string
}

export interface DepartmentInsight {
  department: string
  headcount: number
  average_salary_usd: number
  total_payroll_usd: number
}
