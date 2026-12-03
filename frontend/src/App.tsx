import { AppShell, Group, NavLink, Title } from '@mantine/core'
import { IconChartBar, IconUsers } from '@tabler/icons-react'
import { Navigate, NavLink as RouterNavLink, Route, Routes } from 'react-router-dom'
import { EmployeesPage } from './pages/EmployeesPage'
import { InsightsPage } from './pages/InsightsPage'

export function App() {
  return (
    <AppShell header={{ height: 56 }} navbar={{ width: 220, breakpoint: 'sm' }} padding="lg">
      <AppShell.Header>
        <Group h="100%" px="lg">
          <Title order={4}>ACME Salary Management</Title>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        <NavLink component={RouterNavLink} to="/employees" label="Employees" leftSection={<IconUsers size={18} />} />
        <NavLink component={RouterNavLink} to="/insights" label="Insights" leftSection={<IconChartBar size={18} />} />
      </AppShell.Navbar>

      <AppShell.Main>
        <Routes>
          <Route path="/" element={<Navigate to="/employees" replace />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/insights" element={<InsightsPage />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  )
}
