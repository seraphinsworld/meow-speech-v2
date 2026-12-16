import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import { apiRequest } from '../../infrastructure/http/api_client'
import { PracticeCalendar } from '../components/practice_calendar'
import './admin_screen.css'

type Student = {
  id: number
  fullName: string | null
  email: string
  maxLevel: number | null
  lastLoginAt: string | null
  sessions: number
}
type Dashboard = { levels: { position: number; title: string }[]; students: Student[] }
type QuestionType = 'write_whole' | 'missing_phoneme' | 'find_mistake'
const questionLabels: Record<QuestionType, string> = {
  write_whole: 'Transcription complète',
  missing_phoneme: 'Phonème manquant',
  find_mistake: 'Repérage d’erreur',
}
type VocabularyWord = { id: number; word: string; state: 'known' | 'learning'; unit: string }
type History = {
  vocabulary: VocabularyWord[]
  next: number | null
  sessions: {
    id: number
    title: string
    step: number
    completedAt: string | null
    outcome: 'completed' | 'failed'
    total: number | null
    mistakes: string[] | null
    answers:
      { questionId: string; word: string; correct: boolean; type: QuestionType | null }[] | null
  }[]
}

const parisDateTime = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
})

function date(value: string | null) {
  if (!value) return 'Non enregistrée'
  const normalized = value.trim().replace(' ', 'T').replace(/\s+(Z|[+-]\d{2}:?\d{2})$/i, '$1')
  // Database timestamps without an explicit offset are stored in UTC.
  const parsed = new Date(/[Tt].*(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized) ? normalized : normalized + 'Z')
  return Number.isNaN(parsed.getTime()) ? value : parisDateTime.format(parsed)
}

const studentName = (student: Student) => student.fullName || student.email
const searchKey = (value: string) =>
  value.toLocaleLowerCase('fr-BE').normalize('NFD').replace(/\p{M}/gu, '').trim()

export function AdminScreen() {
  const cache = useQueryClient()
  const dashboard = useQuery({
    queryKey: ['admin-students'],
    queryFn: ({ signal }) => apiRequest<{ data: Dashboard }>('/admin/students', { signal }),
  })
  const createDialog = useRef<HTMLDialogElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const create = useMutation({
    mutationFn: (form: HTMLFormElement) =>
      apiRequest<{ data: { id: number } }>('/admin/students', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      }),
    onSuccess: async ({ data }, form) => {
      form.reset()
      createDialog.current?.close()
      setSearch('')
      await cache.invalidateQueries({ queryKey: ['admin-students'] })
      setSelected(data.id)
    },
  })
  const students = dashboard.data?.data.students ?? []
  const currentStudent = students.find((student) => student.id === selected)
  const terms = searchKey(search).split(/\s+/)
  const visible = students.filter((student) => {
    const haystack = searchKey(`${student.fullName ?? ''} ${student.email}`)
    return terms.every((term) => haystack.includes(term))
  })
  return (
    <main className="admin-screen">
      <div className="admin-shell">
        <header className="admin-top">
          <div>
            <Link to="/settings">← Paramètres de l’application</Link>
            <p className="admin-eyebrow">Meow Speech · Espace enseignant</p>
            <h1>Administration</h1>
          </div>
          <button
            className="admin-primary"
            aria-haspopup="dialog"
            onClick={() => {
              create.reset()
              createDialog.current?.showModal()
            }}
          >
            + Nouvel élève
          </button>
        </header>
        <div className="admin-workspace" data-selected={!!currentStudent}>
          <aside className="admin-directory admin-panel" aria-label="Liste des élèves">
            <div className="admin-directory-head">
              <h2>
                Élèves <span className="admin-count">{students.length}</span>
              </h2>
              <label>
                Rechercher un élève
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nom ou adresse e-mail"
                />
              </label>
            </div>
            {dashboard.isPending && (
              <p className="admin-message" role="status">
                Chargement…
              </p>
            )}
            {dashboard.isError && (
              <p className="admin-message" role="alert">
                {dashboard.error.message}
                <button onClick={() => void dashboard.refetch()}>Réessayer</button>
              </p>
            )}
            {dashboard.isSuccess && visible.length === 0 && (
              <p className="admin-message" role="status">
                {students.length
                  ? 'Aucun résultat pour cette recherche.'
                  : 'Aucun élève pour le moment.'}
              </p>
            )}
            <ul className="admin-directory-list">
              {visible.map((student) => (
                <li key={student.id}>
                  <button
                    className="admin-student"
                    aria-current={student.id === selected ? 'true' : undefined}
                    onClick={() => setSelected(student.id)}
                  >
                    <span className="admin-avatar" aria-hidden="true">
                      {studentName(student).slice(0, 1).toUpperCase()}
                    </span>
                    <span>
                      <strong>{studentName(student)}</strong>
                      {student.fullName && <small>{student.email}</small>}
                    </span>
                    <span aria-hidden="true">›</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
          <section className="admin-record admin-panel" aria-label="Fiche élève">
            {currentStudent && dashboard.data ? (
              <>
                <button className="admin-back" onClick={() => setSelected(null)}>
                  ← Liste des élèves
                </button>
                <StudentDetails
                  key={currentStudent.id}
                  student={currentStudent}
                  levels={dashboard.data.data.levels}
                  onDelete={() => setSelected((id) => (id === currentStudent.id ? null : id))}
                />
              </>
            ) : (
              <div className="admin-empty">
                <span className="admin-eyebrow">Fiche élève</span>
                <h2>Sélectionne un élève</h2>
                <p>Consulte son activité, ses mots et les réglages de son compte.</p>
              </div>
            )}
          </section>
        </div>
      </div>
      <dialog
        ref={createDialog}
        className="admin-create admin-panel"
        aria-labelledby="admin-create-title"
      >
        <div className="admin-row">
          <h2 id="admin-create-title">Nouvel élève</h2>
          <button type="button" aria-label="Fermer" onClick={() => createDialog.current?.close()}>
            ×
          </button>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            create.mutate(event.currentTarget)
          }}
        >
          <label>
            Nom <input name="fullName" maxLength={120} required />
          </label>
          <label>
            Email <input name="email" type="email" maxLength={254} required />
          </label>
          <label>
            Mot de passe{' '}
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={32}
              required
            />
          </label>
          <label>
            Confirmation{' '}
            <input
              name="passwordConfirmation"
              type="password"
              autoComplete="new-password"
              minLength={8}
              maxLength={32}
              required
            />
          </label>
          <button className="admin-primary" disabled={create.isPending}>
            Créer le compte
          </button>
          {create.isError && <p role="alert">{create.error.message}</p>}
        </form>
      </dialog>
    </main>
  )
}

function StudentDetails({
  student,
  levels,
  onDelete,
}: {
  student: Student
  levels: Dashboard['levels']
  onDelete: () => void
}) {
  const [section, setSection] = useState<'activity' | 'vocabulary' | 'manage'>('activity')
  const [pages, setPages] = useState<(number | null)[]>([null])
  const before = section === 'vocabulary' ? null : pages[pages.length - 1]
  const [maxLevel, setMaxLevel] = useState(student.maxLevel?.toString() ?? '')
  const cache = useQueryClient()
  const invalidate = () => cache.invalidateQueries({ queryKey: ['admin-students'] })
  const path = `/admin/students/${student.id}`
  const history = useQuery({
    queryKey: ['admin-students', student.id, before],
    enabled: section !== 'manage',
    queryFn: ({ signal }) =>
      apiRequest<{ data: History }>(path + (before ? `?before=${before}` : ''), { signal }),
  })
  const save = useMutation({
    mutationFn: () =>
      apiRequest(path + '/max-level', {
        method: 'PUT',
        body: JSON.stringify({ maxLevel: maxLevel === '' ? null : Number(maxLevel) }),
      }),
    onSuccess: invalidate,
  })
  const remove = useMutation({
    mutationFn: (confirmation: FormDataEntryValue | null) =>
      apiRequest(path, {
        method: 'DELETE',
        body: JSON.stringify({ confirmation }),
      }),
    onSuccess: async () => {
      onDelete()
      cache.removeQueries({ queryKey: ['admin-students', student.id] })
      await invalidate()
    },
  })
  return (
    <>
      <header className="admin-record-head">
        <div className="admin-row">
          <div>
            <p className="admin-eyebrow">Fiche élève</p>
            <h2>{studentName(student)}</h2>
            {student.fullName && <p className="admin-muted">{student.email}</p>}
          </div>
          <PracticeCalendar userId={student.id} studentName={studentName(student)} />
        </div>
        <dl className="admin-metrics">
          <div>
            <dt>Entraînements</dt>
            <dd>{student.sessions}</dd>
          </div>
          <div>
            <dt>Dernière connexion</dt>
            <dd>{date(student.lastLoginAt)}</dd>
          </div>
          <div>
            <dt>Niveau maximum</dt>
            <dd>{student.maxLevel ?? 'Sans limite'}</dd>
          </div>
        </dl>
      </header>
      <nav className="admin-sections" aria-label="Sections de la fiche">
        {(
          [
            ['activity', 'Activité'],
            ['vocabulary', 'Vocabulaire'],
            ['manage', 'Compte'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} aria-pressed={section === id} onClick={() => setSection(id)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="admin-record-body">
        {section !== 'manage' && history.isPending && <p role="status">Chargement…</p>}
        {section !== 'manage' && history.isError && (
          <p role="alert">
            {history.error.message}
            <button onClick={() => void history.refetch()}>Réessayer</button>
          </p>
        )}
        {section === 'vocabulary' && history.data && (
          <StudentVocabulary words={history.data.data.vocabulary} />
        )}
        {section === 'activity' && history.data && (
          <section>
            <h3>Historique des entraînements</h3>
            {history.data.data.sessions.length === 0 && <p>Aucun entraînement terminé.</p>}
            {history.data.data.sessions.map((session) => (
              <TrainingDetails key={session.id} session={session} />
            ))}
            {pages.length > 1 || history.data.data.next ? (
              <div className="admin-pagination" aria-label="Pages de l’historique">
                <button
                  disabled={pages.length === 1}
                  onClick={() => setPages((current) => current.slice(0, -1))}
                >
                  ← Plus récents
                </button>
                <span>Page {pages.length}</span>
                <button
                  disabled={!history.data.data.next}
                  onClick={() => setPages((current) => [...current, history.data.data.next])}
                >
                  Plus anciens →
                </button>
              </div>
            ) : null}
          </section>
        )}
        {section === 'manage' && (
          <section>
            <h3>Accès au parcours</h3>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                save.mutate()
              }}
            >
              <label>
                Niveau maximum autorisé
                <select
                  value={maxLevel}
                  onChange={(event) => {
                    save.reset()
                    setMaxLevel(event.target.value)
                  }}
                >
                  <option value="">Sans limite</option>
                  {levels.map(({ position, title }) => (
                    <option key={position} value={position}>
                      {position} · {title}
                    </option>
                  ))}
                </select>
              </label>
              <button
                className="admin-primary"
                disabled={
                  save.isPending ||
                  remove.isPending ||
                  maxLevel === (student.maxLevel?.toString() ?? '')
                }
              >
                Enregistrer le plafond
              </button>
              {save.isError && <p role="alert">{save.error.message}</p>}
              {save.isSuccess && <p role="status">Plafond enregistré.</p>}
            </form>
            <details className="admin-danger">
              <summary>Supprimer le compte</summary>
              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  remove.mutate(new FormData(event.currentTarget).get('confirmation'))
                }}
              >
                <label>
                  La suppression est définitive et efface les entraînements et la progression. Tape
                  SUPPRIMER pour confirmer.
                  <input name="confirmation" pattern="SUPPRIMER" autoComplete="off" required />
                </label>
                <button className="admin-delete" disabled={remove.isPending || save.isPending}>
                  Supprimer définitivement
                </button>
                {remove.isError && <p role="alert">{remove.error.message}</p>}
              </form>
            </details>
          </section>
        )}
      </div>
    </>
  )
}

function StudentVocabulary({ words }: { words: VocabularyWord[] }) {
  const [search, setSearch] = useState('')
  const query = searchKey(search)
  return (
    <section>
      <h3>Vocabulaire de l’élève</h3>
      <label className="admin-word-search">
        Rechercher un mot
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
      </label>
      <div className="admin-word-columns">
        {(['known', 'learning'] as const).map((state) => {
          const entries = words.filter((word) => word.state === state)
          const filtered = entries.filter(({ word }) => searchKey(word).includes(query))
          return (
            <section key={state} className="admin-word-group">
              <h4>
                {state === 'known' ? 'Mots connus' : 'En apprentissage'}{' '}
                <span className="admin-count">
                  {query ? `${filtered.length}/` : ''}
                  {entries.length}
                </span>
              </h4>
              {filtered.length === 0 ? (
                <p>{query ? 'Aucun mot trouvé.' : 'Aucun mot pour le moment.'}</p>
              ) : (
                <ul>
                  {filtered.map(({ id, word, unit }) => (
                    <li key={id}>
                      <strong>{word}</strong>
                      <span>{unit}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>
    </section>
  )
}

function TrainingDetails({ session }: { session: History['sessions'][number] }) {
  return (
    <section className="admin-training">
      <div className="admin-row">
        <h4>
          {session.title} · série {session.step}
        </h4>
        <span className="admin-result" data-success={session.outcome === 'completed'}>
          {session.outcome === 'failed' ? 'Échec' : 'Réussite'}
        </span>
      </div>
      <p>{date(session.completedAt)}</p>
      <p>
        {session.mistakes === null || session.total === null
          ? 'Résultat détaillé non enregistré.'
          : `${session.total - session.mistakes.length}/${session.total} bonnes réponses`}
      </p>
      {!!session.answers?.length && (
        <details className="admin-training-answers">
          <summary>
            <span className="admin-training-open">Ouvrir le détail des réponses</span>
            <span className="admin-training-close">Fermer le détail des réponses</span>
          </summary>
          <ol>
            {session.answers.map(({ questionId, word, correct, type }) => (
              <li key={questionId}>
                <strong>{word}</strong>
                <span className="admin-result" data-success={correct}>
                  {correct ? 'Bonne réponse' : 'Erreur'}
                </span>
                <span>{type ? questionLabels[type] : 'Type non enregistré'}</span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  )
}
