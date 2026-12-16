import { useState } from 'react'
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

function date(value: string | null) {
  if (!value) return 'Non enregistrée'
  const parsed = new Date(value.replace(' ', 'T').replace(/ ([+-]\d\d:\d\d)$/, '$1'))
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleString('fr-BE', { dateStyle: 'medium', timeStyle: 'short' })
}

export function AdminScreen() {
  const cache = useQueryClient()
  const dashboard = useQuery({
    queryKey: ['admin-students'],
    queryFn: ({ signal }) => apiRequest<{ data: Dashboard }>('/admin/students', { signal }),
  })
  const create = useMutation({
    mutationFn: (form: HTMLFormElement) =>
      apiRequest('/admin/students', {
        method: 'POST',
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      }),
    onSuccess: (_, form) => {
      form.reset()
      return cache.invalidateQueries({ queryKey: ['admin-students'] })
    },
  })
  const [selected, setSelected] = useState<number | null>(null)
  return (
    <main className="admin-screen">
      <Link to="/settings">← Paramètres</Link>
      <h1>Administration</h1>
      <details>
        <summary>Créer un compte élève</summary>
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
          <button disabled={create.isPending}>Créer le compte</button>
          {create.isError && <p role="alert">{create.error.message}</p>}
          {create.isSuccess && <p role="status">Compte créé.</p>}
        </form>
      </details>
      <h2>Élèves {dashboard.data && `(${dashboard.data.data.students.length})`}</h2>
      {dashboard.isPending && <p role="status">Chargement…</p>}
      {dashboard.isError && <p role="alert">{dashboard.error.message}</p>}
      {dashboard.data?.data.students.length === 0 && <p>Aucun élève pour le moment.</p>}
      {dashboard.data?.data.students.map((student) => (
        <article key={student.id}>
          <h3>{student.fullName || student.email}</h3>
          {student.fullName && <p>{student.email}</p>}
          <p>Dernière connexion : {date(student.lastLoginAt)}</p>
          <p>Entraînements terminés : {student.sessions}</p>
          <p>Niveau maximum : {student.maxLevel ?? 'Sans limite'}</p>
          <button
            aria-expanded={selected === student.id}
            onClick={() => setSelected(selected === student.id ? null : student.id)}
          >
            {selected === student.id ? 'Fermer la fiche' : 'Ouvrir la fiche'}
          </button>
          {selected === student.id && (
            <StudentDetails
              student={student}
              levels={dashboard.data!.data.levels}
              onDelete={() => setSelected(null)}
            />
          )}
        </article>
      ))}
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
  const [before, setBefore] = useState<number | null>(null)
  const [maxLevel, setMaxLevel] = useState(student.maxLevel?.toString() ?? '')
  const cache = useQueryClient()
  const invalidate = () => cache.invalidateQueries({ queryKey: ['admin-students'] })
  const path = `/admin/students/${student.id}`
  const history = useQuery({
    queryKey: ['admin-students', student.id, before],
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
      <PracticeCalendar userId={student.id} studentName={student.fullName || student.email} />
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
        <button disabled={save.isPending || remove.isPending}>Enregistrer le plafond</button>
        {save.isError && <p role="alert">{save.error.message}</p>}
        {save.isSuccess && <p role="status">Plafond enregistré.</p>}
      </form>
      {history.isPending && <p role="status">Chargement…</p>}
      {history.isError && <p role="alert">{history.error.message}</p>}
      {history.data && <StudentVocabulary words={history.data.data.vocabulary} />}
      <h4>Historique des entraînements</h4>
      {history.data?.data.sessions.length === 0 && <p>Aucun entraînement terminé.</p>}
      {history.data?.data.sessions.map((session) => (
        <TrainingDetails key={session.id} session={session} />
      ))}
      {before && <button onClick={() => setBefore(null)}>Sessions récentes</button>}
      {history.data?.data.next && (
        <button onClick={() => setBefore(history.data!.data.next)}>Sessions précédentes</button>
      )}
      <details>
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
          <button disabled={remove.isPending || save.isPending}>Supprimer définitivement</button>
          {remove.isError && <p role="alert">{remove.error.message}</p>}
        </form>
      </details>
    </>
  )
}

function StudentVocabulary({ words }: { words: VocabularyWord[] }) {
  return (
    <section>
      <h4>Vocabulaire de l’élève</h4>
      {(['known', 'learning'] as const).map((state) => {
        const entries = words.filter((word) => word.state === state)
        return (
          <details key={state}>
            <summary>
              {state === 'known' ? 'Mots connus' : 'Mots en apprentissage'} ({entries.length})
            </summary>
            {entries.length === 0 ? (
              <p>Aucun mot pour le moment.</p>
            ) : (
              <ul>
                {entries.map(({ id, word, unit }) => (
                  <li key={id}>
                    <strong>{word}</strong> · {unit}
                  </li>
                ))}
              </ul>
            )}
          </details>
        )
      })}
    </section>
  )
}

function TrainingDetails({ session }: { session: History['sessions'][number] }) {
  return (
    <section className="admin-training">
      <h5>
        {session.title} · série {session.step} ·{' '}
        {session.outcome === 'failed' ? 'Échec' : 'Réussite'}
      </h5>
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
                <strong>{word}</strong> · {correct ? 'Bonne réponse' : 'Erreur'} ·{' '}
                {type ? questionLabels[type] : 'Type non enregistré'}
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  )
}
