const pronunciationVoices = ['en-US', 'en-GB', 'us-m', 'gb-f'] as const
export type PronunciationVoice = (typeof pronunciationVoices)[number]

export function isPronunciationVoice(value: unknown): value is PronunciationVoice {
  return pronunciationVoices.some((voice) => voice === value)
}

export type UserSettings = {
  pronunciationVoice: PronunciationVoice
  autoValidate: boolean
  autoPlayPronunciation: boolean
  soundEffectsEnabled: boolean
  soundEffectsVolume: number
  pronunciationVolume: number
}

export const defaultUserSettings: UserSettings = {
  pronunciationVoice: 'en-US',
  autoValidate: true,
  autoPlayPronunciation: false,
  soundEffectsEnabled: true,
  soundEffectsVolume: 0.35,
  pronunciationVolume: 0.8,
}

export function isUserSettings(
  value: unknown
): value is Omit<UserSettings, 'pronunciationVoice'> & { pronunciationVoice?: PronunciationVoice } {
  if (typeof value !== 'object' || value === null) return false
  const settings = value as Record<string, unknown>
  return (
    (settings.pronunciationVoice === undefined ||
      isPronunciationVoice(settings.pronunciationVoice)) &&
    typeof settings.autoValidate === 'boolean' &&
    typeof settings.autoPlayPronunciation === 'boolean' &&
    typeof settings.soundEffectsEnabled === 'boolean' &&
    isVolume(settings.soundEffectsVolume) &&
    isVolume(settings.pronunciationVolume)
  )
}

function isVolume(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1
}
