import { useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router'
import { useUnits } from '../../application/use_units'
import { LevelQuestionnaireRun } from './level_questionnaire_screen'

type Props = { onLogout: () => void; isLoggingOut: boolean }
/** One map node is one learning level. Session steps are never navigation choices. */
export function LearningSessionScreen(props: Props) {
  const { unitId } = useParams()
  const location = useLocation()
  const { units, isLoading, error } = useUnits()
  if (isLoading) return <p role="status">Chargement de la session…</p>
  if (error)
    return (
      <main>
        <a href="/">Retour au parcours</a>
        <p role="alert">Impossible de charger la session.</p>
      </main>
    )
  const unit = units.find((unit) => unit.id === Number(unitId))
  if (!unit?.isActive) return <Navigate to="/" replace />
  return (
    <SessionRun
      key={`${unit.id}:${location.key}`}
      {...props}
      unitId={unit.id}
      initialStep={unit.currentLevel || 15}
    />
  )
}
function SessionRun({ initialStep, ...props }: Props & { unitId: number; initialStep: number }) {
  // Freeze the API's compatibility step for this run: saving refreshes unit progress.
  const [levelNumber] = useState(initialStep)
  return <LevelQuestionnaireRun {...props} levelNumber={levelNumber} />
}
export function LegacySessionRedirect() {
  const { unitId } = useParams()
  return <Navigate to={`/levels/${unitId}/session`} replace />
}
