import { Link } from 'react-router'
import type { Question } from '../../../domain/models/question/question.ts'
import { PawIcon } from '../../approved/components/icons/PawIcon'
import { PageShell } from '../page_shell.tsx'
import './level_summary.css'
import { MistakeReview } from './mistake_review.tsx'

type Props = {
  questionCount: number
  attemptedQuestionCount: number
  interrupted: boolean
  mistakes: Question[]
  completionStatus: 'pending' | 'saving' | 'saved' | 'error'
  completionError: string | null
  onRetry: () => void
}

export function LevelSummary({
  questionCount,
  attemptedQuestionCount,
  interrupted,
  mistakes,
  completionStatus,
  completionError,
  onRetry,
}: Props) {
  return (
    <PageShell
      className="session-summary"
      hideBack
      title={
        interrupted
          ? 'Chaque essai te fait avancer.'
          : mistakes.length === 0
            ? 'Un sans-faute !'
            : 'Bien joué !'
      }
      description={
        interrupted
          ? 'Tes trois vies sont épuisées. Reprends à ton rythme.'
          : 'Un pas de plus dans ton parcours.'
      }
    >
      <section className="summary-panel" aria-label="Bilan de la session">
        <div className={`summary-emblem${interrupted ? ' is-interrupted' : ''}`} aria-hidden="true">
          <PawIcon />
        </div>
        <p className="summary-result">
          <strong>{attemptedQuestionCount - mistakes.length}</strong>
          <span> / {attemptedQuestionCount}</span>
        </p>
        <p className="summary-result-label">
          bonnes réponses ·{' '}
          {interrupted
            ? `${attemptedQuestionCount} questions sur ${questionCount}`
            : `${questionCount} questions`}
        </p>
        {!interrupted && mistakes.length > 0 ? (
          <MistakeReview mistakes={mistakes} />
        ) : !interrupted ? (
          <p className="summary-perfect">Aucune faute à revoir. Bien joué !</p>
        ) : (
          <p className="summary-perfect">
            Trois cœurs ont été perdus. Repose-toi et retente ta chance !
          </p>
        )}
        {!interrupted && (completionStatus === 'pending' || completionStatus === 'saving') && (
          <p className="summary-save-state" role="status">
            Enregistrement de ta progression…
          </p>
        )}
        {!interrupted && completionStatus === 'saved' && (
          <p className="summary-save-state" role="status">
            Ta progression est enregistrée.
          </p>
        )}
        {!interrupted && completionStatus === 'error' && (
          <p className="page-notice units-error" role="alert">
            {completionError ?? 'Impossible d’enregistrer votre progression.'}{' '}
            <button className="secondary-button" type="button" onClick={onRetry}>
              Réessayer
            </button>
          </p>
        )}
        {(interrupted || completionStatus === 'saved') && (
          <div className="summary-continue-action">
            <Link className="primary-button" to="/">
              Continuer
            </Link>
          </div>
        )}
      </section>
    </PageShell>
  )
}
