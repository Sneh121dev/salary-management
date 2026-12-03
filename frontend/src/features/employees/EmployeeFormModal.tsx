import { Autocomplete, Button, Group, Modal, NumberInput, Select, SimpleGrid, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { notifications } from '@mantine/notifications'
import { ApiError } from '../../api/client'
import { useSaveEmployee } from '../../api/employees'
import type { Employee, EmployeeInput, Lookups } from '../../api/types'

interface Props {
  opened: boolean
  onClose: () => void
  employee: Employee | null
  lookups: Lookups | undefined
}

interface FormValues {
  full_name: string
  email: string
  job_title: string
  department: string
  country_code: string | null
  annual_salary: number | string
  hire_date: string
}

const todayIso = () => new Date().toISOString().slice(0, 10)

const LABELS: Record<string, string> = {
  full_name: 'Full name',
  email: 'Email',
  job_title: 'Job title',
  department: 'Department',
  country_code: 'Country',
  annual_salary: 'Annual salary',
  hire_date: 'Hire date',
}

const required = (field: string) => (value: unknown) =>
  value === null || value === undefined || String(value).trim() === '' ? `${LABELS[field]} is required` : null

function initialValues(employee: Employee | null): FormValues {
  return {
    full_name: employee?.full_name ?? '',
    email: employee?.email ?? '',
    job_title: employee?.job_title ?? '',
    department: employee?.department ?? '',
    country_code: employee?.country_code ?? null,
    annual_salary: employee ? Number(employee.annual_salary) : '',
    hire_date: employee?.hire_date ?? '',
  }
}

export function EmployeeFormModal({ opened, onClose, employee, lookups }: Props) {
  return (
    <Modal opened={opened} onClose={onClose} title={employee ? 'Edit employee' : 'Add employee'} size="lg">
      {/* Keyed so the form resets whenever a different employee is opened. */}
      {opened && <EmployeeForm key={employee?.id ?? 'new'} employee={employee} lookups={lookups} onDone={onClose} />}
    </Modal>
  )
}

function EmployeeForm({ employee, lookups, onDone }: { employee: Employee | null; lookups?: Lookups; onDone: () => void }) {
  const save = useSaveEmployee()

  const form = useForm<FormValues>({
    initialValues: initialValues(employee),
    validate: {
      full_name: required('full_name'),
      email: (value) => required('email')(value) ?? (/^\S+@\S+\.\S+$/.test(value) ? null : 'Enter a valid email'),
      job_title: required('job_title'),
      department: required('department'),
      country_code: required('country_code'),
      annual_salary: (value) =>
        required('annual_salary')(value) ?? (Number(value) > 0 ? null : 'Annual salary must be greater than 0'),
      hire_date: (value) => required('hire_date')(value) ?? (value > todayIso() ? "Hire date can't be in the future" : null),
    },
  })

  const currency = lookups?.countries.find((c) => c.code === form.values.country_code)?.currency

  async function handleSubmit(values: FormValues) {
    const input: EmployeeInput = { ...values, country_code: values.country_code ?? '', annual_salary: Number(values.annual_salary) }
    try {
      await save.mutateAsync({ id: employee?.id, input })
      notifications.show({ color: 'green', message: employee ? 'Employee updated' : 'Employee added' })
      onDone()
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length) {
        form.setErrors(
          Object.fromEntries(
            Object.entries(error.fieldErrors).map(([field, messages]) => [field, `${LABELS[field] ?? field} ${messages.join(', ')}`]),
          ),
        )
      } else {
        notifications.show({ color: 'red', message: error instanceof Error ? error.message : 'Something went wrong' })
      }
    }
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <TextInput label="Full name" withAsterisk {...form.getInputProps('full_name')} />
        <TextInput label="Email" type="email" withAsterisk {...form.getInputProps('email')} />
        <Autocomplete
          label="Job title"
          withAsterisk
          data={lookups?.job_titles ?? []}
          limit={8}
          {...form.getInputProps('job_title')}
        />
        <Autocomplete label="Department" withAsterisk data={lookups?.departments ?? []} {...form.getInputProps('department')} />
        <Select
          label="Country"
          withAsterisk
          searchable
          data={(lookups?.countries ?? []).map((c) => ({ value: c.code, label: `${c.name} (${c.currency})` }))}
          {...form.getInputProps('country_code')}
        />
        <NumberInput
          label={`Annual salary${currency ? ` (${currency})` : ''}`}
          description="Base salary in the employee's local currency"
          withAsterisk
          min={0}
          thousandSeparator=","
          hideControls
          {...form.getInputProps('annual_salary')}
        />
        <TextInput label="Hire date" type="date" max={todayIso()} withAsterisk {...form.getInputProps('hire_date')} />
      </SimpleGrid>
      <Group justify="flex-end" mt="lg">
        <Button variant="default" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={save.isPending}>
          Save
        </Button>
      </Group>
    </form>
  )
}
