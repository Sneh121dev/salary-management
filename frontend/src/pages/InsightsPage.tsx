import { Alert, Button, Loader, Select, SimpleGrid, Stack, Table, Text, Title } from '@mantine/core'
import { BarChart } from '@mantine/charts'
import { useState } from 'react'
import { useCountryInsights, useDepartmentInsights, useJobTitleInsights, useOverview } from '../api/insights'
import { SalaryTable } from '../features/insights/SalaryTable'
import { SectionCard } from '../features/insights/SectionCard'
import { StatTile } from '../features/insights/StatTile'
import { formatCompactMoney, formatMoney, formatNumber } from '../lib/format'

const usd = (value: number) => formatMoney(value, 'USD')
const usdCompact = (value: number) => formatCompactMoney(value, 'USD')
const barProps = { radius: [0, 4, 4, 0] as [number, number, number, number] }

export function InsightsPage() {
  const overview = useOverview()
  const countries = useCountryInsights()
  const departments = useDepartmentInsights()

  const [chosenCountry, setChosenCountry] = useState<string | null>(null)
  const selectedCountry = chosenCountry ?? countries.data?.[0]?.country_code ?? null
  const jobTitles = useJobTitleInsights(selectedCountry)
  const selected = countries.data?.find((c) => c.country_code === selectedCountry)

  const error = overview.error ?? countries.error ?? departments.error
  if (error) return <Alert color="red">Could not load insights: {error.message}</Alert>

  const o = overview.data
  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Salary insights</Title>
        <Text size="sm" c="dimmed">
          Country and job title figures are in local currency. Organisation and department totals are converted to USD
          using fixed exchange rates ({o?.rates_version ?? '…'}).
        </Text>
      </div>

      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }}>
        <StatTile label="Headcount" value={o ? formatNumber(o.headcount) : '…'} hint={o && `${o.departments} departments`} />
        <StatTile label="Countries" value={o ? formatNumber(o.countries) : '…'} />
        <StatTile label="Total annual payroll" value={o ? formatCompactMoney(o.total_payroll_usd, 'USD') : '…'} hint="USD" />
        <StatTile
          label="Median salary"
          value={o ? formatMoney(o.median_salary_usd, 'USD') : '…'}
          hint={o ? `Average ${formatMoney(o.average_salary_usd, 'USD')}` : undefined}
        />
      </SimpleGrid>

      <SectionCard title="Pay by country" description="Headcount and salary range in each country's local currency.">
        {countries.isPending ? (
          <Loader size="sm" />
        ) : (
          <>
            <div>
              <Text size="sm" fw={600} mb="xs">
                Average salary by country (USD)
              </Text>
              <BarChart
                h={Math.max(220, (countries.data?.length ?? 0) * 30)}
                data={[...(countries.data ?? [])].sort((a, b) => b.average_salary_usd - a.average_salary_usd)}
                dataKey="country_name"
                orientation="vertical"
                yAxisProps={{ width: 110 }}
                series={[{ name: 'average_salary_usd', label: 'Average salary (USD)', color: 'indigo.6' }]}
                valueFormatter={usd}
                xAxisProps={{ tickFormatter: usdCompact }}
                barProps={barProps}
                gridAxis="x"
              />
            </div>
            <SalaryTable
              caption="Salary by country"
              groupLabel="Country"
              rows={(countries.data ?? []).map((c) => ({
                ...c,
                key: c.country_code,
                label: c.country_name,
                action: (
                  <Button
                    size="compact-xs"
                    variant={c.country_code === selectedCountry ? 'light' : 'subtle'}
                    aria-label={`Job titles in ${c.country_name}`}
                    onClick={() => setChosenCountry(c.country_code)}
                  >
                    Job titles
                  </Button>
                ),
              }))}
            />
          </>
        )}
      </SectionCard>

      <SectionCard
        title={`Pay by job title${selected ? ` in ${selected.country_name}` : ''}`}
        description={selected ? `Use this to check whether an offer is in range. Amounts in ${selected.currency}.` : undefined}
        action={
          <Select
            aria-label="Country for job titles"
            w={220}
            searchable
            allowDeselect={false}
            data={(countries.data ?? []).map((c) => ({ value: c.country_code, label: c.country_name }))}
            value={selectedCountry}
            onChange={setChosenCountry}
          />
        }
      >
        {jobTitles.isError && <Alert color="red">{jobTitles.error.message}</Alert>}
        <SalaryTable
          caption="Salary by job title"
          groupLabel="Job title"
          rows={(jobTitles.data ?? []).map((j) => ({ ...j, key: j.job_title, label: j.job_title }))}
        />
      </SectionCard>

      <SectionCard title="Departments" description="Organisation-wide, converted to USD.">
        <SimpleGrid cols={{ base: 1, md: 2 }}>
          <div>
            <Text size="sm" fw={600} mb="xs">
              Headcount
            </Text>
            <BarChart
              h={260}
              data={departments.data ?? []}
              dataKey="department"
              orientation="vertical"
              yAxisProps={{ width: 130 }}
              series={[{ name: 'headcount', label: 'Headcount', color: 'indigo.6' }]}
              valueFormatter={formatNumber}
              barProps={barProps}
              gridAxis="x"
            />
          </div>
          <div>
            <Text size="sm" fw={600} mb="xs">
              Average salary (USD)
            </Text>
            <BarChart
              h={260}
              data={departments.data ?? []}
              dataKey="department"
              orientation="vertical"
              yAxisProps={{ width: 130 }}
              series={[{ name: 'average_salary_usd', label: 'Average salary (USD)', color: 'indigo.6' }]}
              valueFormatter={usd}
              xAxisProps={{ tickFormatter: usdCompact }}
              barProps={barProps}
              gridAxis="x"
            />
          </div>
        </SimpleGrid>
        <Table.ScrollContainer minWidth={480}>
          <Table striped aria-label="Departments">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Department</Table.Th>
                <Table.Th ta="right">Headcount</Table.Th>
                <Table.Th ta="right">Average salary (USD)</Table.Th>
                <Table.Th ta="right">Annual payroll (USD)</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {(departments.data ?? []).map((d) => (
                <Table.Tr key={d.department}>
                  <Table.Td>{d.department}</Table.Td>
                  <Table.Td ta="right">{formatNumber(d.headcount)}</Table.Td>
                  <Table.Td ta="right">{usd(d.average_salary_usd)}</Table.Td>
                  <Table.Td ta="right">{usdCompact(d.total_payroll_usd)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      </SectionCard>
    </Stack>
  )
}
