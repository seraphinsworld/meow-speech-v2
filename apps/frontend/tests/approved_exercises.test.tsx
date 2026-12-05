import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { QuestionView } from '../src/ui/components/questions/question_view'
import { MissingPhonemeQuestion } from '../src/domain/models/question/missing_phoneme_question'
import { FindMistakeQuestion } from '../src/domain/models/question/find_mistake_question'
import { WriteWholeQuestion } from '../src/domain/models/question/write_whole_question'
afterEach(cleanup)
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
