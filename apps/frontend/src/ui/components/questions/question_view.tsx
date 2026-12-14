import { useEffect, useRef, useState } from 'react'
import type { Question, QuestionAnswer } from '../../../domain/models/question/question.ts'
import {
  TranscriptionExercise,
  MissingPhonemeExercise,
  PhonemeErrorExercise,
  V11_ROWS,
  V11_PHONEMES,
} from '../../approved'

type Props = {
  question: Question
  keyboardPhonemes: string[]
  disabled: boolean
  autoValidate: boolean
  pronunciationUrl?: string | null
  pronunciationVolume: number
  onTap: () => void
  onAnswer: (answer: QuestionAnswer) => void
  progress: number
  onQuit: () => void
  feedback?: string
  onContinue?: () => void
  lives?: number
}
export function QuestionView({
  question,
  keyboardPhonemes,
  disabled,
  autoValidate,
  pronunciationUrl = question.pronunciationUrl,
  pronunciationVolume,
  onTap,
  onAnswer,
  progress,
  onQuit,
  feedback,
  onContinue,
  lives,
}: Props) {
  const [value, setValue] = useState<string[]>([])
  const audio = useRef<HTMLAudioElement | null>(null)
  useEffect(
    () => () => {
      audio.current?.pause()
    },
    []
  )
  const extraPhonemes = [
    ...new Set([
      ...keyboardPhonemes,
      ...(question.type === 'missing_phoneme' ? question.options : []),
    ]),
  ].filter((token) => !V11_PHONEMES.includes(token))
  const keyboardRows = extraPhonemes.length ? [...V11_ROWS, extraPhonemes] : V11_ROWS
  const common = {
    word: question.promptWord,
    progress,
    onQuit,
    lives,
    disabled,
    feedback,
    onContinue,
    onPlayAudio: () => {
      if (!pronunciationUrl) return
      audio.current?.pause()
      audio.current = new Audio(pronunciationUrl)
      audio.current.volume = pronunciationVolume
      void audio.current.play().catch(() => undefined)
    },
  }
  switch (question.type) {
    case 'write_whole':
      return (
        <TranscriptionExercise
          showSubmit={!autoValidate}
          {...common}
          status={onContinue ? 'incorrect' : 'idle'}
          value={value}
          slotCount={question.answerPhonemes.length}
          keyboardRows={keyboardRows}
          enabledPhonemes={keyboardPhonemes}
          onChange={(tokens) => {
            onTap()
            setValue(tokens)
            if (autoValidate && tokens.length === question.answerPhonemes.length)
              onAnswer({ type: question.type, phonemes: tokens })
          }}
          onSubmit={() => onAnswer({ type: question.type, phonemes: value })}
        />
      )
    case 'missing_phoneme':
      return (
        <MissingPhonemeExercise
          {...common}
          phonemes={question.transcription}
          keyboardRows={keyboardRows}
          missingIndex={question.targetIndex}
          answer={question.answer}
          choices={question.options}
          autoValidate={autoValidate}
          onTap={onTap}
          onAnswer={(phoneme) => onAnswer({ type: question.type, phoneme })}
        />
      )
    case 'find_mistake':
      return (
        <PhonemeErrorExercise
          {...common}
          phonemes={question.displayedTranscription}
          incorrectIndex={question.hasMistake ? (question.wrongIndex ?? undefined) : undefined}
          autoValidate={autoValidate}
          onTap={onTap}
          onAnswer={(wrongIndex) => onAnswer({ type: question.type, wrongIndex })}
        />
      )
  }
}
