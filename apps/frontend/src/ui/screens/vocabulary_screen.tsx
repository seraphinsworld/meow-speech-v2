import type { User } from '../../domain/models/user.ts'
import { useVocabulary } from '../../application/use_vocabulary.ts'
import { PageShell } from '../components/page_shell.tsx'
import { AppHeader } from '../components/app_header.tsx'

type Props = { user: User; onLogout: () => void; isLoggingOut: boolean }

export function VocabularyScreen({ user, onLogout, isLoggingOut }: Props) {
  const { units, isLoading, error } = useVocabulary()

  return (
    <PageShell
      title="Mon vocabulaire"
      eyebrow="UN SON À LA FOIS"
      description="Les mots que tu apprends et ceux que tu connais déjà."
      className="vocabulary-layout"
      header={
        <AppHeader
          onLogout={onLogout}
          isLoggingOut={isLoggingOut}
          backTo={{ to: '/', label: 'Parcours' }}
        />
      }
    >
      <section className="vocabulary-section" aria-label="Ton vocabulaire">
        <div className="vocabulary-player">
          <span className="vocabulary-avatar" aria-hidden="true">
            {user.initials || 'M'}
          </span>
          <span>{user.fullName || user.email}</span>
        </div>
        {isLoading && (
          <p className="units-state" role="status">
            Chargement du vocabulaire…
          </p>
        )}
        {error && (
          <p className="units-state units-error" role="alert">
            Impossible de charger ton vocabulaire.
          </p>
        )}
        {!isLoading && !error && (
          <div className="vocabulary-units">
            {units.map((unit) =>
              unit.locked ? (
                <article className="vocabulary-unit vocabulary-unit--locked" key={unit.id}>
                  <span className="vocabulary-lock" aria-hidden="true">
                    ✦
                  </span>
                  <h2>Unité secrète</h2>
                  <p>Termine un niveau dans l’unité précédente pour la découvrir.</p>
                </article>
              ) : (
                <article className="vocabulary-unit" key={unit.id}>
                  <span className="eyebrow">NIVEAU {unit.position}</span>
                  <h2>{unit.title}</h2>
                  <p className="vocabulary-phonemes">{unit.activePhonemes.join(' · ')}</p>
                  <VocabularyGroup
                    title="Mots connus"
                    words={unit.knownWords}
                    empty="Aucun mot connu pour le moment."
                  />
                  <VocabularyGroup
                    title="En cours d’apprentissage"
                    words={unit.learningWords}
                    empty="Aucun mot en cours d’apprentissage pour le moment."
                  />
                </article>
              )
            )}
          </div>
        )}
      </section>
    </PageShell>
  )
}

function VocabularyGroup({
  title,
  words,
  empty,
}: {
  title: string
  words: Array<{ word: string; ipa: string }>
  empty: string
}) {
  return (
    <section className="vocabulary-group" aria-label={title}>
      <h3>{title}</h3>
      {words.length ? (
        <ul className="vocabulary-word-list">
          {words.map(({ word, ipa }) => (
            <li key={word}>
              <span>{word}</span>
              <small>/{ipa.replace(/^\/+|\/+$/g, '')}/</small>
            </li>
          ))}
        </ul>
      ) : (
        <p className="vocabulary-empty">{empty}</p>
      )}
    </section>
  )
}
