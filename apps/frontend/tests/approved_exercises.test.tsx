import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { QuestionView } from '../src/ui/components/questions/question_view'
import { MissingPhonemeQuestion } from '../src/domain/models/question/missing_phoneme_question'
import { FindMistakeQuestion } from '../src/domain/models/question/find_mistake_question'
import { WriteWholeQuestion } from '../src/domain/models/question/write_whole_question'
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
const base = {
  id: 'q1',
  promptWord: 'worker',
  pronunciationUrl: '/worker.mp3',
  vocabularyWord: 'worker',
}
const props = {
  keyboardPhonemes: ['w', 'ɝ', 'k', 'ɚ'],
  disabled: false,
  autoValidate: true,
  pronunciationVolume: 0.8,
  onTap: vi.fn(),
  progress: 0,
  onQuit: vi.fn(),
}
it('reports an incorrect first choice to the app instead of silently retrying', async () => {
  const onAnswer = vi.fn()
  const question = new MissingPhonemeQuestion({
    ...base,
    type: 'missing_phoneme',
    answer: 'ɝ',
    options: ['ɝ', 'ɚ'],
    targetIndex: 1,
    transcription: ['w', 'ɝ', 'k', 'ɚ'],
  })
  render(<QuestionView {...props} question={question} onAnswer={onAnswer} />)
  await userEvent.click(screen.getByRole('button', { name: 'Insérer ɚ' }))
  expect(onAnswer).toHaveBeenCalledExactlyOnceWith({ type: 'missing_phoneme', phoneme: 'ɚ' })
})
it('waits for validation and submits no-error as null', async () => {
  const onAnswer = vi.fn()
  const question = new FindMistakeQuestion({
    ...base,
    type: 'find_mistake',
    displayedTranscription: ['w'],
    expectedPhoneme: null,
    wrongPhoneme: null,
    wrongIndex: null,
    hasMistake: false,
  })
  render(<QuestionView {...props} autoValidate={false} question={question} onAnswer={onAnswer} />)
  await userEvent.click(screen.getByRole('button', { name: 'Aucune erreur' }))
  expect(onAnswer).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: /Valider/ }))
  expect(onAnswer).toHaveBeenCalledExactlyOnceWith({ type: 'find_mistake', wrongIndex: null })
})
it('keeps multi-character tokens intact and supports curriculum-only phonemes', async () => {
  const onAnswer = vi.fn()
  const question = new WriteWholeQuestion({
    ...base,
    type: 'write_whole',
    answerPhonemes: ['tʃ', 'ɚ'],
  })
  render(
    <QuestionView
      {...props}
      keyboardPhonemes={['tʃ', 'ɚ']}
      question={question}
      onAnswer={onAnswer}
    />
  )
  expect(screen.queryByRole('button', { name: /Valider/ })).toBeNull()
  await userEvent.click(screen.getByRole('button', { name: 'Insérer tʃ' }))
  expect(onAnswer).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: 'Insérer ɚ' }))
  expect(onAnswer).toHaveBeenCalledExactlyOnceWith({ type: 'write_whole', phonemes: ['tʃ', 'ɚ'] })
})

it('keeps the wrong answer visible and reuses the submit control to continue in automatic mode', async () => {
  const play = vi.fn().mockResolvedValue(undefined)
  const pause = vi.fn()
  vi.stubGlobal('Audio', class {
    volume = 1
    play = play
    pause = pause
  })
  const onAnswer = vi.fn()
  const onContinue = vi.fn()
  const question = new WriteWholeQuestion({ ...base, type: 'write_whole', answerPhonemes: ['ɝ'] })
  const { rerender } = render(<QuestionView {...props} question={question} onAnswer={onAnswer} />)
  await userEvent.click(screen.getByRole('button', { name: 'Insérer ɚ' }))
  rerender(
    <QuestionView
      {...props}
      question={question}
      onAnswer={onAnswer}
      disabled
      feedback="La bonne transcription était /ɝ/."
      onContinue={onContinue}
    />
  )
  expect(screen.getByRole('group', { name: /Transcription/ }).getAttribute('data-status')).toBe(
    'incorrect'
  )
  expect(screen.getByRole('group', { name: /Transcription/ }).textContent).toBe('ɚ')
  expect(screen.getByText('La bonne transcription était /ɝ/.')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Insérer ɚ' })).toBeNull()
  expect(screen.queryByRole('button', { name: /Valider/ })).toBeNull()
  const replay = screen.getByRole('button', { name: 'Écouter worker' })
  expect(replay.hasAttribute('disabled')).toBe(false)
  await userEvent.click(replay)
  await userEvent.click(replay)
  expect(play).toHaveBeenCalledTimes(2)
  expect(onContinue).not.toHaveBeenCalled()
  await userEvent.click(screen.getByRole('button', { name: /Continuer/ }))
  expect(onContinue).toHaveBeenCalledTimes(1)
  expect(onAnswer).toHaveBeenCalledTimes(1)
})
