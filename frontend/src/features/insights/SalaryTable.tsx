import { Table } from '@mantine/core'
import type { ReactNode } from 'react'
import type { SalaryStats } from '../../api/types'
import { formatMoney, formatNumber } from '../../lib/format'

const num = { ta: 'right', style: { fontVariantNumeric: 'tabular-nums' } } as const

interface Row extends SalaryStats {
  key: string
  label: ReactNode
  currency: string
  action?: ReactNode
}

// Min / median / average / max per group, in each row's own currency.
export function SalaryTable({ caption, groupLabel, rows }: { caption: string; groupLabel: string; rows: Row[] }) {
  const hasActions = rows.some((r) => r.action)
  return (
    <Table.ScrollContainer minWidth={640}>
      <Table striped highlightOnHover aria-label={caption}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{groupLabel}</Table.Th>
            <Table.Th {...num}>Headcount</Table.Th>
            <Table.Th {...num}>Min</Table.Th>
            <Table.Th {...num}>Median</Table.Th>
            <Table.Th {...num}>Average</Table.Th>
            <Table.Th {...num}>Max</Table.Th>
            {hasActions && <Table.Th />}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map((row) => (
            <Table.Tr key={row.key}>
              <Table.Td>{row.label}</Table.Td>
              <Table.Td {...num}>{formatNumber(row.headcount)}</Table.Td>
              <Table.Td {...num}>{formatMoney(row.min_salary, row.currency)}</Table.Td>
              <Table.Td {...num} fw={600}>
                {formatMoney(row.median_salary, row.currency)}
              </Table.Td>
              <Table.Td {...num}>{formatMoney(row.average_salary, row.currency)}</Table.Td>
              <Table.Td {...num}>{formatMoney(row.max_salary, row.currency)}</Table.Td>
              {hasActions && <Table.Td ta="right">{row.action}</Table.Td>}
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  )
}
