import { PracticeCalendar } from '../components/practice_calendar'
import { useEffect, useRef, useState } from 'react'
import { PageShell } from '../components/page_shell'
import { Link } from 'react-router'
import { useUserSettings } from '../../application/use_user_settings.ts'
import { type UserSettings } from '../../domain/models/user_settings.ts'
import { pronunciationPreviewUrl } from '../../infrastructure/audio/pronunciation_audio'
import { SettingsScreen as ApprovedSettings } from '../approved'

type Props = { userId: number; isAdmin?: boolean; onLogout: () => void; isLoggingOut: boolean }
export function SettingsScreen({ userId, isAdmin, onLogout, isLoggingOut }: Props) {
  const { settings, isLoading, error, save } = useUserSettings()
  const [draft, setDraft] = useState<UserSettings | null>(null)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const pending = useRef<UserSettings | null>(null)
  const writing = useRef(false)
  const visibleSettings = draft ?? settings
  const preview = useRef<HTMLAudioElement | null>(null)
  useEffect(() => () => preview.current?.pause(), [])
  async function persist(next: UserSettings) {
    pending.current = next
    if (writing.current) return

    writing.current = true
    setSaveStatus('saving')
    try {
      // Only one write at a time; collapse intervening slider updates into the latest visibleSettings.
      while (pending.current) {
        const snapshot = pending.current
        pending.current = null
        try {
          await save(snapshot)
        } catch {
          if (pending.current) continue
          setSaveStatus('error')
          return
        }
      }
      setDraft(null)
      setSaveStatus('saved')
    } finally {
      writing.current = false
    }
  }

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
        activity={<PracticeCalendar userId={userId} />}
        backHref="/"
        saveStatus={saveStatus}
        onRetry={() => void persist(visibleSettings)}
        value={{
          pronunciationVoice: visibleSettings.pronunciationVoice,
          automaticValidation: visibleSettings.autoValidate,
          automaticPronunciation: visibleSettings.autoPlayPronunciation,
          soundEffects: visibleSettings.soundEffectsEnabled,
          effectsVolume: Math.round(visibleSettings.soundEffectsVolume * 100),
          pronunciationVolume: Math.round(visibleSettings.pronunciationVolume * 100),
        }}
        onChange={(next) => {
          const nextSettings = {
            pronunciationVoice: next.pronunciationVoice,
            autoValidate: next.automaticValidation,
            autoPlayPronunciation: next.automaticPronunciation,
            soundEffectsEnabled: next.soundEffects,
            soundEffectsVolume: next.effectsVolume / 100,
            pronunciationVolume: next.pronunciationVolume / 100,
          }
          setDraft(nextSettings)
          void persist(nextSettings)
        }}
        onPreviewVoice={() => {
          preview.current?.pause()
          const audio = new Audio(pronunciationPreviewUrl(visibleSettings.pronunciationVoice))
          audio.volume = visibleSettings.pronunciationVolume
          preview.current = audio
          void audio.play().catch(() => undefined)
        }}
      />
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
