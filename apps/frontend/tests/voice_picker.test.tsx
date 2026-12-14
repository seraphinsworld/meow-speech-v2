import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { useState } from 'react'
import { SettingsScreen, type SettingsValues } from '../src/ui/approved/components/SettingsScreen/SettingsScreen'

test('voice cards change the selected voice and let the learner preview it', async () => {
  const preview = vi.fn()
  function Settings() {
    const [value, setValue] = useState<SettingsValues>({
      pronunciationVoice: 'en-US', automaticValidation: true, automaticPronunciation: false,
      soundEffects: true, effectsVolume: 50, pronunciationVolume: 80,
    })
    return <SettingsScreen value={value} onChange={setValue} onSave={() => {}} onPreviewVoice={() => preview(value.pronunciationVoice)} backHref="/" />
  }
  const user = userEvent.setup()
  render(<Settings />)
  expect(screen.getAllByRole('radio')).toHaveLength(3)
  const daniel = screen.getByRole<HTMLInputElement>('radio', { name: /Daniel/ })
  await user.click(daniel)
  expect(daniel.checked).toBe(true)
  await user.click(screen.getByRole('button', { name: /Écouter la voix choisie/ }))
  expect(preview).toHaveBeenCalledWith('en-GB')
})
