import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { LevelSummary } from '../src/ui/components/questions/level_summary'
import { WriteWholeQuestion } from '../src/domain/models/question/write_whole_question'

afterEach(cleanup)
const mistake = new WriteWholeQuestion({
  id: 'q1',
  type: 'write_whole',
  promptWord: 'out',
  vocabularyWord: 'out',
  pronunciationUrl: '/out.mp3',
  answerPhonemes: ['aʊ', 't'],
})
const base = {
  unitId: 1,
  nextUnit: { id: 2, title: 'Next' },
  questionCount: 10,
  attemptedQuestionCount: 10,
  interrupted: false,
  mistakes: [mistake],
  completionStatus: 'saved' as const,
  completionError: null,
  onRetry: vi.fn(),
}

it('shows corrections and next actions only after progression has been saved', () => {
  const { rerender } = render(
    <MemoryRouter>
      <LevelSummary {...base} completionStatus="saving" />
    </MemoryRouter>
  )
  expect(screen.getByText('out')).toBeTruthy()
  expect(screen.getByRole('status').textContent).toContain('Enregistrement')
  expect(screen.queryByRole('link', { name: 'Nouvelle session' })).toBeNull()
  rerender(
    <MemoryRouter>
      <LevelSummary {...base} />
    </MemoryRouter>
  )
  expect(screen.getByRole('link', { name: 'Nouvelle session' }).getAttribute('href')).toBe(
    '/levels/1/session'
  )
  expect(screen.getByRole('link', { name: 'Niveau 2 →' })).toBeTruthy()
})

it('lets interrupted sessions restart without claiming saved progress or suggesting the next level', () => {
  render(
    <MemoryRouter>
      <LevelSummary
        {...base}
        interrupted
        attemptedQuestionCount={4}
        mistakes={[mistake, mistake, mistake]}
      />
    </MemoryRouter>
  )
  expect(screen.getByText('4 questions sur 10', { exact: false })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Recommencer la session' }).getAttribute('href')).toBe(
    '/levels/1/session'
  )
  expect(screen.queryByRole('status')).toBeNull()
  expect(screen.queryByRole('link', { name: 'Niveau 2 →' })).toBeNull()
})

it('keeps save errors retryable and always provides an exit', async () => {
  const onRetry = vi.fn()
  render(
    <MemoryRouter>
      <LevelSummary
        {...base}
        completionStatus="error"
        completionError="Connexion perdue"
        onRetry={onRetry}
      />
    </MemoryRouter>
  )
  expect(screen.getByRole('alert').textContent).toContain('Connexion perdue')
  await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
  expect(onRetry).toHaveBeenCalledOnce()
  expect(screen.getAllByRole('link', { name: /Retour au parcours/ }).length).toBeGreaterThan(0)
})
