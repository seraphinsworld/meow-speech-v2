import { Link } from 'react-router'
import type { Question } from '../../../domain/models/question/question.ts'
import { MistakeReview } from './mistake_review.tsx'

type Props = {
  unitId: number
  levelNumber: number
  nextLevelNumber: number | null
  nextUnit: { id: number; title: string } | null
  questionCount: number
  attemptedQuestionCount: number
  interrupted: boolean
  mistakes: Question[]
  completionStatus: 'pending' | 'saving' | 'saved' | 'error'
  completionError: string | null
  onRetry: () => void
}

export function LevelSummary({
  unitId,
  nextUnit,
  questionCount,
  attemptedQuestionCount,
  interrupted,
  mistakes,
  completionStatus,
  completionError,
  onRetry,
}: Props) {
  return (
    <main className="questionnaire-screen">
      <section className="questionnaire-card level-summary">
        <span className="eyebrow">SESSION DU NIVEAU {unitId} {interrupted ? 'INTERROMPUE' : 'TERMINÉE'}</span>
        <h1>{interrupted ? 'On reprend plus tard.' : mistakes.length === 0 ? 'Bravo !' : 'C’est terminé.'}</h1>
        <p className="summary-score">
          {attemptedQuestionCount - mistakes.length} bonnes réponses sur {attemptedQuestionCount}
          {interrupted ? ` · ${mistakes.length} erreurs, plus de vies` : ` · ${questionCount} questions`}
        </p>
        {!interrupted && mistakes.length > 0 ? (
          <MistakeReview mistakes={mistakes} />
        ) : !interrupted ? (
          <p className="summary-perfect">Aucune faute à revoir. Bien joué !</p>
        ) : <p className="summary-perfect">Trois cœurs ont été perdus. Repose-toi et retente ta chance !</p>}
        {!interrupted && completionStatus === 'saving' && <p role="status">Enregistrement de votre progression…</p>}
        {!interrupted && completionStatus === 'saved' && <p role="status">Votre progression est enregistrée.</p>}
        {!interrupted && completionStatus === 'error' && (
          <p className="units-error" role="alert">
            {completionError ?? 'Impossible d’enregistrer votre progression.'}{' '}
            <button type="button" onClick={onRetry}>
              Réessayer
            </button>
          </p>
        )}
        {(interrupted || completionStatus === 'saved') && (
          <nav className="summary-next-actions" aria-label="Continuer ton parcours">
            <Link className="primary-button" to={`/levels/${unitId}/session`}>
              {interrupted ? 'Recommencer la session' : 'Nouvelle session'}
            </Link>
            {nextUnit && (
              <Link className="secondary-button" to={`/levels/${nextUnit.id}/session`}>
                Niveau {nextUnit.id} →
              </Link>
            )}
          </nav>
        )}
        <Link className="summary-back-link" to="/">
          Retour au parcours
        </Link>
      </section>
    </main>
  )
}
