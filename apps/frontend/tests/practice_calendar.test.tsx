import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { PracticeCalendar } from '../src/ui/components/practice_calendar'

vi.mock('../src/infrastructure/http/api_client', () => ({
  apiRequest: async () => ({ data: { today: '2026-08-31', streak: 1, days: { '2026-08-31': 3, '2026-08-30': 0 } } }),
}))

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
})

test('opens at the last two rows of the previous month in a scrollable calendar with bounded dates and no legend', async () => {
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value(this: HTMLDialogElement) { this.open = true },
  })
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value(this: HTMLDialogElement) { this.open = false },
  })
  function CurrentLocation() {
    return <span data-testid="location">{useLocation().pathname}</span>
  }
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    return this.getAttribute('aria-label') === '20 juillet 2026 : pas d’entraînement' ? 420 : 0
  })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/account']}>
        <PracticeCalendar userId={1} variant="badge" />
        <CurrentLocation />
      </MemoryRouter>
    </QueryClientProvider>,
  )

  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /ouvrir le calendrier/i }))
  const today = await screen.findByLabelText('31 août 2026 : 3 leçon(s) réussie(s)')
  expect(today.getAttribute('aria-current')).toBe('date')
  expect(today.getAttribute('data-tier')).toBe('3')
  expect(today.getAttribute('data-inactive')).toBe('false')
  expect(screen.getByLabelText('29 août 2026 : pas d’entraînement').getAttribute('data-inactive')).toBe('true')
  expect(screen.getByLabelText('30 août 2026 : entraînement sans réussite').getAttribute('data-inactive')).toBe('false')
  expect(screen.getByLabelText('1 septembre 2026 : à venir').getAttribute('data-inactive')).toBe('false')
  expect(screen.getByRole('region', { name: 'Mois du calendrier' }).scrollTop).toBe(420)
  const days = screen.getByRole('dialog').querySelectorAll('.practice-day')
  expect(days[0].getAttribute('aria-label')).toBe('1 janvier 2025 : pas d’entraînement')
  expect(days[days.length - 1].getAttribute('aria-label')).toBe('28 février 2027 : à venir')
  expect(screen.queryByText('Leçons réussies')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: 'Fermer' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  fireEvent.click(screen.getByRole('button', { name: /ouvrir le calendrier/i }))
  const dialog = screen.getByRole('dialog')
  fireEvent.pointerDown(dialog, { clientX: 10, clientY: 10 })
  fireEvent.click(dialog, { clientX: 10, clientY: 10 })
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.getByTestId('location').textContent).toBe('/account')
})
