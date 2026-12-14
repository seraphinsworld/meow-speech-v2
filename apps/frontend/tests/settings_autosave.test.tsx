import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { defaultUserSettings } from '../src/domain/models/user_settings'
import { SettingsScreen } from '../src/ui/screens/settings_screen'

const { save } = vi.hoisted(() => ({ save: vi.fn() }))
vi.mock('../src/application/use_user_settings.ts', () => ({
  useUserSettings: () => ({ settings: defaultUserSettings, save }),
}))

vi.mock("../src/ui/components/practice_calendar", () => ({ PracticeCalendar: () => null }))
beforeEach(() => save.mockReset())
afterEach(cleanup)

function openSettings() {
  render(<MemoryRouter><SettingsScreen userId={1} onLogout={() => {}} isLoggingOut={false} /></MemoryRouter>)
  return userEvent.setup()
}

test('saves on change and serializes edits made while saving', async () => {
  let finish!: () => void
  save.mockImplementationOnce(() => new Promise<void>((resolve) => { finish = resolve }))
  save.mockResolvedValue(undefined)
  const user = openSettings()
  expect(save).not.toHaveBeenCalled()
  expect(screen.queryByRole('button', { name: /^Enregistrer$/ })).toBeNull()

  await user.click(screen.getByRole('radio', { name: /Daniel/ }))
  await user.click(screen.getByRole('radio', { name: /Martin/ }))
  expect(save).toHaveBeenCalledExactlyOnceWith({ ...defaultUserSettings, pronunciationVoice: 'en-GB' })
  expect(screen.getByText('Enregistrement…').getAttribute('role')).toBe('status')

  await act(async () => finish())
  expect(save).toHaveBeenLastCalledWith({ ...defaultUserSettings, pronunciationVoice: 'us-m' })
  expect(screen.getByText('Préférences enregistrées.').getAttribute('role')).toBe('status')
})

test('keeps unsaved changes and retries them after an error', async () => {
  save.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(undefined)
  const user = openSettings()
  const daniel = screen.getByRole<HTMLInputElement>('radio', { name: /Daniel/ })
  await user.click(daniel)
  const retry = await screen.findByRole('button', { name: 'Réessayer' })
  expect(daniel.checked).toBe(true)
  await user.click(retry)
  await screen.findByText('Préférences enregistrées.')
  expect(save).toHaveBeenCalledTimes(2)
  expect(save.mock.calls[0]).toEqual(save.mock.calls[1])
})
