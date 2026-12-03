import { screen } from '@testing-library/react'
import { App } from './App'
import { renderWithProviders } from './test/render'

describe('App', () => {
  it('redirects the root path to the employees page', () => {
    renderWithProviders(<App />, { route: '/' })
    expect(screen.getByRole('heading', { name: 'Employees' })).toBeInTheDocument()
  })

  it('renders navigation to employees and insights', () => {
    renderWithProviders(<App />)
    expect(screen.getByRole('link', { name: /employees/i })).toHaveAttribute('href', '/employees')
    expect(screen.getByRole('link', { name: /insights/i })).toHaveAttribute('href', '/insights')
  })
})
