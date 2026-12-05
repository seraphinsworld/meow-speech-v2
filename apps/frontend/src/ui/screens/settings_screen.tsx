import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useUserSettings } from '../../application/use_user_settings.ts'
import { defaultUserSettings } from '../../domain/models/user_settings.ts'
import { SettingsScreen as ApprovedSettings } from '../approved'

type Props = { onLogout: () => void; isLoggingOut: boolean }
export function SettingsScreen({ onLogout, isLoggingOut }: Props) {
  const { settings, isLoading, error, isSaving, saveError, save } = useUserSettings()
  const [draft, setDraft] = useState(defaultUserSettings)
  const [saved, setSaved] = useState(false)
  useEffect(() => setDraft(settings), [settings])
  if (isLoading || error)
    return (
      <main className="units-state" role={error ? 'alert' : 'status'}>
        <Link to="/">Retour</Link>
        <p>{error ? 'Impossible de charger tes paramètres.' : 'Chargement de tes paramètres…'}</p>
      </main>
    )
  return (
    <>
      <ApprovedSettings
        backHref="/"
        saved={saved}
        saving={isSaving}
        value={{
          automaticValidation: draft.autoValidate,
          automaticPronunciation: draft.autoPlayPronunciation,
          soundEffects: draft.soundEffectsEnabled,
          effectsVolume: Math.round(draft.soundEffectsVolume * 100),
          pronunciationVolume: Math.round(draft.pronunciationVolume * 100),
        }}
        onChange={(next) => {
          setSaved(false)
          setDraft({
            autoValidate: next.automaticValidation,
            autoPlayPronunciation: next.automaticPronunciation,
            soundEffectsEnabled: next.soundEffects,
            soundEffectsVolume: next.effectsVolume / 100,
            pronunciationVolume: next.pronunciationVolume / 100,
          })
        }}
        onSave={() => {
          if (!isSaving)
            void save(draft)
              .then(() => setSaved(true))
              .catch(() => setSaved(false))
        }}
      />
      {saveError && (
        <p className="app-save-error" role="alert">
          Impossible d’enregistrer les paramètres. Réessaie.
        </p>
      )}
      <nav className="app-account-links" aria-label="Compte">
        <Link to="/vocabulary">Vocabulaire</Link>
        <button onClick={onLogout} disabled={isLoggingOut}>
          Déconnexion
        </button>
      </nav>
    </>
  )
}
