import { useEffect, useRef, useState } from 'react'
import { PageShell } from '../components/page_shell'
import { Link } from 'react-router'
import { useUserSettings } from '../../application/use_user_settings.ts'
import { defaultUserSettings } from '../../domain/models/user_settings.ts'
import { pronunciationAudioUrl } from '../../infrastructure/audio/pronunciation_audio'
import { SettingsScreen as ApprovedSettings } from '../approved'

type Props = { isAdmin?: boolean; onLogout: () => void; isLoggingOut: boolean }
export function SettingsScreen({ isAdmin, onLogout, isLoggingOut }: Props) {
  const { settings, isLoading, error, isSaving, saveError, save } = useUserSettings()
  const [draft, setDraft] = useState(defaultUserSettings)
  const [saved, setSaved] = useState(false)
  const preview = useRef<HTMLAudioElement | null>(null)
  useEffect(() => setDraft(settings), [settings])
  useEffect(() => () => preview.current?.pause(), [])
  if (isLoading || error)
    return (
      <PageShell title="Tes paramètres">
        <p className="page-notice" role={error ? 'alert' : 'status'}>
          {error ? 'Impossible de charger tes paramètres.' : 'Chargement de tes paramètres…'}
        </p>
      </PageShell>
    )
  return (
    <>
      <ApprovedSettings
        backHref="/"
        saved={saved}
        saving={isSaving}
        value={{
          pronunciationVoice: draft.pronunciationVoice,
          automaticValidation: draft.autoValidate,
          automaticPronunciation: draft.autoPlayPronunciation,
          soundEffects: draft.soundEffectsEnabled,
          effectsVolume: Math.round(draft.soundEffectsVolume * 100),
          pronunciationVolume: Math.round(draft.pronunciationVolume * 100),
        }}
        onChange={(next) => {
          setSaved(false)
          setDraft({
            pronunciationVoice: next.pronunciationVoice,
            autoValidate: next.automaticValidation,
            autoPlayPronunciation: next.automaticPronunciation,
            soundEffectsEnabled: next.soundEffects,
            soundEffectsVolume: next.effectsVolume / 100,
            pronunciationVolume: next.pronunciationVolume / 100,
          })
        }}
        onPreviewVoice={() => {
          preview.current?.pause()
          const audio = new Audio(pronunciationAudioUrl('car', draft.pronunciationVoice))
          audio.volume = draft.pronunciationVolume
          preview.current = audio
          void audio.play().catch(() => undefined)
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
        {isAdmin && <Link to="/admin">Administration</Link>}
        <Link to="/vocabulary">Vocabulaire</Link>
        <button onClick={onLogout} disabled={isLoggingOut}>
          Déconnexion
        </button>
      </nav>
    </>
  )
}
