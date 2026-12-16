import { useEffect, useRef, useState } from 'react'

export type VocabularyWord = {
  id: number
  word: string
  state: 'known' | 'learning'
  unit: string
  step: number
  nextDueAt: number | null
  lastReviewedAt: number | null
}

const columns = [
  { id: 'start', title: 'En apprentissage', hint: 'Première révision ou délai de 5 min' },
  { id: 'hour', title: 'Consolidation', hint: 'Délai de 1 h' },
  { id: 'day', title: 'Dernier palier', hint: 'Délai de 24 h' },
  { id: 'known', title: 'Connus', hint: 'Dernière révision réussie' },
] as const

export function vocabularyColumn(word: VocabularyWord): (typeof columns)[number]['id'] {
  if (word.state === 'known') return 'known'
  if (word.step >= 2) return 'day'
  if (word.step === 1) return 'hour'
  return 'start'
}

export function isReadyToAdvance(word: VocabularyWord, now: number) {
  return (
    word.state === 'learning' &&
    word.lastReviewedAt != null &&
    word.nextDueAt != null &&
    word.nextDueAt <= now
  )
}

const searchKey = (value: string) =>
  value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim()

const parisTime = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
})

export function VocabularyBoard({
  studentName,
  words,
}: {
  studentName: string
  words: VocabularyWord[]
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState(Date.now)
  const [search, setSearch] = useState('')
  const query = searchKey(search)
  const known = words.filter(({ state }) => state === 'known').length

  useEffect(() => {
    if (!open) return
    const timer = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(timer)
  }, [open])

  return (
    <section>
      <div className="admin-row">
        <div>
          <h3>Vocabulaire de l’élève</h3>
          <p className="admin-muted">
            {words.length - known} en apprentissage · {known} connus
          </p>
        </div>
        <button
          className="admin-primary"
          aria-haspopup="dialog"
          onClick={() => {
            setNow(Date.now())
            dialog.current?.showModal()
            setOpen(true)
          }}
        >
          Ouvrir le Kanban
        </button>
      </div>
      <dialog
        ref={dialog}
        className="admin-vocabulary-dialog"
        aria-labelledby="admin-vocabulary-title"
        onClose={() => {
          setOpen(false)
          setSearch('')
        }}
      >
        <header className="admin-vocabulary-header">
          <div className="admin-row">
            <div>
              <p className="admin-eyebrow">Fiche élève · Vocabulaire</p>
              <h2 id="admin-vocabulary-title">Progression des mots · {studentName}</h2>
            </div>
            <form method="dialog">
              <button>Fermer</button>
            </form>
          </div>
          <label className="admin-word-search">
            Rechercher un mot
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </header>
        {open && (
          <div
            className="admin-vocabulary-scroll"
            role="region"
            aria-label="Colonnes du Kanban"
            tabIndex={0}
          >
            <div className="admin-word-columns">
              {columns.map(({ id, title, hint }) => {
                const entries = words.filter((word) => vocabularyColumn(word) === id)
                const filtered = entries.filter(({ word }) => searchKey(word).includes(query))
                return (
                  <section key={id} className="admin-word-group" data-stage={id}>
                    <h3>
                      {title}{' '}
                      <span className="admin-count">
                        {query ? filtered.length + '/' : ''}
                        {entries.length}
                      </span>
                    </h3>
                    <p className="admin-word-hint">{hint}</p>
                    {filtered.length ? (
                      <ul>
                        {filtered.map((word) => (
                          <li key={word.id}>
                            <strong>{word.word}</strong>
                            <span>{word.unit}</span>
                            {word.state === 'learning' && (
                              <small
                                className="admin-word-review"
                                data-ready={isReadyToAdvance(word, now)}
                              >
                                {isReadyToAdvance(word, now) && <strong>Prêt à avancer</strong>}
                                {word.nextDueAt != null ? (
                                  <time dateTime={new Date(word.nextDueAt).toISOString()}>
                                    {word.lastReviewedAt == null
                                      ? 'Première révision · '
                                      : 'Échéance · '}
                                    {parisTime.format(word.nextDueAt)}
                                  </time>
                                ) : (
                                  <span>Échéance non renseignée</span>
                                )}
                              </small>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="admin-word-empty">{query ? 'Aucun résultat' : 'Aucun mot'}</p>
                    )}
                  </section>
                )
              })}
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
