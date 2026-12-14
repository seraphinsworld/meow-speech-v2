import { useEffect, useState } from 'react'
import { Navigate, useParams, useNavigate } from 'react-router'
import { useLevel } from '../../application/use_level.ts'
import { useLevelCompletion } from '../../application/use_level_completion.ts'
import { useUnits } from '../../application/use_units.ts'
import { useUserSettings } from '../../application/use_user_settings.ts'
import { playKeyboardTap, playSuccessChime } from '../../infrastructure/audio/feedback_sounds.ts'
import type { Question, QuestionAnswer } from '../../domain/models/question/question.ts'
import { isLevelPlayable, isUnitActive } from '../../domain/models/units.ts'
import { PageShell, SessionState } from '../components/page_shell.tsx'
import { LevelSummary } from '../components/questions/level_summary.tsx'
import { correctionForQuestion } from '../components/questions/question_feedback.tsx'
import { pronunciationAudioUrl } from '../../infrastructure/audio/pronunciation_audio'
import { QuestionView } from '../components/questions/question_view.tsx'
import './level_loading.css'

type Props = { onLogout: () => void; isLoggingOut: boolean }

const loadingMotivations = [
  'Pas à pas',
  'Quel plaisir de vous voir pratiquer !',
  'Les racines poussent !',
  'Chaque mot compte',
  'Vous avancez déjà',
  'Une belle habitude prend forme',
  'Continuez à votre rythme',
  'Votre curiosité vous fait grandir',
  'Natural Time',
  'Bravo de prendre ce temps pour vous',
]

export function LevelQuestionnaireScreen({ onLogout, isLoggingOut }: Props) {
  const { unitId: rawUnitId, levelNumber: rawLevelNumber } = useParams()
  const unitId = Number(rawUnitId)
  const levelNumber = Number(rawLevelNumber)
  const validRoute =
    Number.isInteger(unitId) && unitId > 0 && Number.isInteger(levelNumber) && levelNumber > 0

  if (!validRoute) return <Navigate to="/" replace />

  return (
    <LevelQuestionnaireRun
      key={`${unitId}:${levelNumber}`}
      unitId={unitId}
      levelNumber={levelNumber}
      onLogout={onLogout}
      isLoggingOut={isLoggingOut}
    />
  )
}

type RunProps = Props & { unitId: number; levelNumber: number }

export function LevelQuestionnaireRun({ unitId, levelNumber }: RunProps) {
  const navigate = useNavigate()
  const unitsQuery = useUnits()
  const levelQuery = useLevel(unitId, levelNumber)
  const { settings } = useUserSettings()
  const [questionIndex, setQuestionIndex] = useState(0)
  const [revealedQuestion, setRevealedQuestion] = useState<Question | null>(null)
  const [mistakes, setMistakes] = useState<Question[]>([])
  const [interrupted, setInterrupted] = useState(false)
  const [minimumLoadingElapsed, setMinimumLoadingElapsed] = useState(false)
  const [loadingMotivation] = useState(
    () => loadingMotivations[Math.floor(Math.random() * loadingMotivations.length)]
  )
  const [results, setResults] = useState<
    Array<{ questionId: string; word: string; correct: boolean }>
  >([])
  const level = levelQuery.level
  const question = level?.questions[questionIndex]
  const audioUrl = question
    ? pronunciationAudioUrl(question.vocabularyWord, settings.pronunciationVoice)
    : null
  const isFinished = Boolean(level && questionIndex >= level.questions.length)

  useEffect(() => {
    const timer = window.setTimeout(() => setMinimumLoadingElapsed(true), 1300)
    return () => window.clearTimeout(timer)
  }, [unitId, levelNumber])

  useEffect(() => {
    if (
      interrupted ||
      !audioUrl ||
      !settings.autoPlayPronunciation ||
      !minimumLoadingElapsed ||
      unitsQuery.isLoading ||
      levelQuery.isLoading
    ) {
      return
    }
    const audio = new Audio(audioUrl)
    audio.volume = settings.pronunciationVolume
    void audio.play().catch(() => undefined)
    return () => audio.pause()
  }, [
    question?.id,
    interrupted,
    audioUrl,
    settings.autoPlayPronunciation,
    settings.pronunciationVolume,
    minimumLoadingElapsed,
    unitsQuery.isLoading,
    levelQuery.isLoading,
  ])
  const completion = useLevelCompletion({
    enabled: isFinished || interrupted,
    unitId,
    levelNumber,
    sessionId: level?.sessionId ?? null,
    results,
  })

  const unit = unitsQuery.units.find((candidate) => candidate.id === unitId)

  if (unitsQuery.error || levelQuery.error) return <SessionState error />

  if (unitsQuery.isLoading || levelQuery.isLoading || !minimumLoadingElapsed) {
    return (
      <PageShell className="level-loading-page" title="Chargement en cours">
        <h1 className="level-loading-title">{loadingMotivation}</h1>
        <section className="level-loading" aria-label="Chargement en cours">
          <div
            className="level-loading-card"
            role="status"
            aria-label="Chargement en cours"
            aria-live="polite"
            aria-busy="true"
          >
            <div className="level-loading-emblem" aria-hidden="true">
              <span className="level-loading-orbit" />
              <svg viewBox="0 0 64 64" focusable="false">
                <ellipse cx="17" cy="21" rx="5.5" ry="7" />
                <ellipse cx="28" cy="15" rx="5.5" ry="7" />
                <ellipse cx="40" cy="16" rx="5.5" ry="7" />
                <ellipse cx="50" cy="24" rx="5.5" ry="7" />
                <path d="M32 29c-4.8 0-7.5 4-10.5 7.3-3.1 3.4-5.5 6.8-4.2 10.1 1.2 3.1 5.2 3.6 9.2 2.2 3.5-1.2 5.8-1.3 9.1 0 4 1.5 8 .9 9.1-2.2 1.3-3.3-1.1-6.7-4.2-10.1C39.5 33 36.8 29 32 29Z" />
              </svg>
            </div>
            <div className="level-loading-track" aria-hidden="true">
              <span />
            </div>
            <span className="level-loading-caption">Chargement en cours</span>
          </div>
        </section>
      </PageShell>
    )
  }

  if (!unit || !isUnitActive(unit)) return <Navigate to="/" replace />
  if (!isLevelPlayable(unit, levelNumber)) return <Navigate to="/" replace />

  if (!level) return <Navigate to="/" replace />

  if (questionIndex >= level.questions.length || (interrupted && !revealedQuestion)) {
    return (
      <LevelSummary
        questionCount={level.questions.length}
        attemptedQuestionCount={results.length}
        interrupted={interrupted}
        mistakes={mistakes}
        completionStatus={completion.status}
        completionError={completion.error}
        onRetry={completion.retry}
      />
    )
  }

  if (!question) return <Navigate to="/" replace />
  const currentQuestion = question

  function submitAnswer(answer: QuestionAnswer) {
    if (revealedQuestion) return

    if (currentQuestion.checkAnswer(answer)) {
      if (settings.soundEffectsEnabled) playSuccessChime(settings.soundEffectsVolume)
      setResults((current) => [
        ...current,
        { questionId: currentQuestion.id, word: currentQuestion.vocabularyWord, correct: true },
      ])
      setQuestionIndex((current) => current + 1)
      return
    }

    setMistakes((current) => [...current, currentQuestion])
    setResults((current) => [
      ...current,
      { questionId: currentQuestion.id, word: currentQuestion.vocabularyWord, correct: false },
    ])
    if (mistakes.length + 1 >= 3) setInterrupted(true)
    setRevealedQuestion(currentQuestion)
  }

  function continueAfterCorrection() {
    setRevealedQuestion(null)
    if (interrupted) return
    setQuestionIndex((current) => current + 1)
  }

  const progress = ((questionIndex + (revealedQuestion ? 1 : 0)) / level.questions.length) * 100

  return (
    <main className="app-exercise">
      <QuestionView
        pronunciationUrl={audioUrl}
        progress={progress / 100}
        lives={3 - mistakes.length}
        onQuit={() => navigate('/')}
        key={question.id}
        question={question}
        keyboardPhonemes={level.keyboardPhonemes}
        disabled={revealedQuestion !== null}
        autoValidate={settings.autoValidate}
        pronunciationVolume={settings.pronunciationVolume}
        onTap={() => {
          if (settings.soundEffectsEnabled) playKeyboardTap(settings.soundEffectsVolume)
        }}
        feedback={revealedQuestion ? correctionForQuestion(revealedQuestion) : undefined}
        onContinue={revealedQuestion ? continueAfterCorrection : undefined}
        onAnswer={submitAnswer}
      />
    </main>
  )
}
