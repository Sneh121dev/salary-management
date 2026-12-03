import {
  ActionIcon,
  Alert,
  Button,
  Group,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core'
import { useDebouncedCallback } from '@mantine/hooks'
import { IconPencil, IconPlus, IconSearch, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import { useEmployees, useLookups } from '../api/employees'
import type { Employee } from '../api/types'
import { DeleteEmployeeModal } from '../features/employees/DeleteEmployeeModal'
import { EmployeeFormModal } from '../features/employees/EmployeeFormModal'
import { SortableHeader } from '../features/employees/SortableHeader'
import { useEmployeeFilters } from '../features/employees/useEmployeeFilters'
import { formatDate, formatMoney, formatNumber } from '../lib/format'

export function EmployeesPage() {
  const { filters, update, toggleSort } = useEmployeeFilters()
  const employees = useEmployees(filters)
  const lookups = useLookups()

  const [search, setSearch] = useState(filters.q ?? '')
  const applySearch = useDebouncedCallback((q: string) => update({ q: q.trim() }), 300)

  const [editing, setEditing] = useState<Employee | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [deleting, setDeleting] = useState<Employee | null>(null)

  const openForm = (employee: Employee | null) => {
    setEditing(employee)
    setFormOpen(true)
  }

  const meta = employees.data?.meta
  const rows = employees.data?.data ?? []

  return (
    <Stack>
      <Group justify="space-between">
        <div>
          <Title order={2}>Employees</Title>
          <Text c="dimmed" size="sm">
            {meta ? `${formatNumber(meta.total)} employees` : 'Loading…'}
          </Text>
        </div>
        <Button leftSection={<IconPlus size={16} />} onClick={() => openForm(null)}>
          Add employee
        </Button>
      </Group>

      <Group grow preventGrowOverflow={false} wrap="wrap">
        <TextInput
          placeholder="Search name or email"
          leftSection={<IconSearch size={16} />}
          value={search}
          onChange={(event) => {
            setSearch(event.currentTarget.value)
            applySearch(event.currentTarget.value)
          }}
          miw={220}
        />
        <Select
          placeholder="All countries"
          aria-label="Country"
          clearable
          searchable
          data={(lookups.data?.countries ?? []).map((c) => ({ value: c.code, label: c.name }))}
          value={filters.country || null}
          onChange={(value) => update({ country: value ?? '' })}
        />
        <Select
          placeholder="All departments"
          aria-label="Department"
          clearable
          searchable
          data={lookups.data?.departments ?? []}
          value={filters.department || null}
          onChange={(value) => update({ department: value ?? '' })}
        />
        <Select
          placeholder="All job titles"
          aria-label="Job title"
          clearable
          searchable
          data={lookups.data?.job_titles ?? []}
          value={filters.job_title || null}
          onChange={(value) => update({ job_title: value ?? '' })}
        />
      </Group>

      {employees.isError && <Alert color="red">Could not load employees: {employees.error.message}</Alert>}

      <Paper withBorder radius="md" style={{ overflowX: 'auto', opacity: employees.isPlaceholderData ? 0.6 : 1 }}>
        <Table striped highlightOnHover verticalSpacing="sm" miw={900}>
          <Table.Thead>
            <Table.Tr>
              <SortableHeader field="full_name" label="Name" {...filters} onSort={toggleSort} />
              <Table.Th>Job title</Table.Th>
              <Table.Th>Department</Table.Th>
              <Table.Th>Country</Table.Th>
              <SortableHeader field="annual_salary" label="Salary" align="right" {...filters} onSort={toggleSort} />
              <SortableHeader field="hire_date" label="Hire date" {...filters} onSort={toggleSort} />
              <Table.Th w={90} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((employee) => (
              <Table.Tr key={employee.id}>
                <Table.Td>
                  <Text size="sm" fw={500}>
                    {employee.full_name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {employee.email}
                  </Text>
                </Table.Td>
                <Table.Td>{employee.job_title}</Table.Td>
                <Table.Td>{employee.department}</Table.Td>
                <Table.Td>{employee.country_name}</Table.Td>
                <Table.Td ta="right" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatMoney(employee.annual_salary, employee.currency)}
                </Table.Td>
                <Table.Td>{formatDate(employee.hire_date)}</Table.Td>
                <Table.Td>
                  <Group gap={4} wrap="nowrap">
                    <Tooltip label="Edit">
                      <ActionIcon variant="subtle" aria-label={`Edit ${employee.full_name}`} onClick={() => openForm(employee)}>
                        <IconPencil size={16} />
                      </ActionIcon>
                    </Tooltip>
                    <Tooltip label="Delete">
                      <ActionIcon
                        variant="subtle"
                        color="red"
                        aria-label={`Delete ${employee.full_name}`}
                        onClick={() => setDeleting(employee)}
                      >
                        <IconTrash size={16} />
                      </ActionIcon>
                    </Tooltip>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
            {employees.isSuccess && rows.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={7}>
                  <Text ta="center" c="dimmed" py="lg">
                    No employees match these filters.
                  </Text>
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Paper>

      {meta && meta.total_pages > 1 && (
        <Group justify="space-between">
          <Text size="sm" c="dimmed">
            Showing {formatNumber((meta.page - 1) * meta.per_page + 1)}–
            {formatNumber(Math.min(meta.page * meta.per_page, meta.total))} of {formatNumber(meta.total)}
          </Text>
          <Pagination total={meta.total_pages} value={meta.page} onChange={(page) => update({ page })} siblings={1} />
        </Group>
      )}

      <EmployeeFormModal opened={formOpen} onClose={() => setFormOpen(false)} employee={editing} lookups={lookups.data} />
      <DeleteEmployeeModal employee={deleting} onClose={() => setDeleting(null)} />
    </Stack>
  )
}
