import { Center, Group, Table, Text, UnstyledButton } from '@mantine/core'
import { IconChevronDown, IconChevronUp, IconSelector } from '@tabler/icons-react'
import type { SortDirection, SortField } from '../../api/types'

interface Props {
  field: SortField
  label: string
  sort?: SortField
  direction?: SortDirection
  onSort: (field: SortField) => void
  align?: 'left' | 'right'
}

export function SortableHeader({ field, label, sort, direction, onSort, align = 'left' }: Props) {
  const active = sort === field
  const Icon = active ? (direction === 'asc' ? IconChevronUp : IconChevronDown) : IconSelector
  return (
    <Table.Th aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <UnstyledButton onClick={() => onSort(field)} w="100%">
        <Group justify={align === 'right' ? 'flex-end' : 'flex-start'} gap={4} wrap="nowrap">
          <Text fw={600} size="sm">
            {label}
          </Text>
          <Center>
            <Icon size={14} stroke={1.5} />
          </Center>
        </Group>
      </UnstyledButton>
    </Table.Th>
  )
}
