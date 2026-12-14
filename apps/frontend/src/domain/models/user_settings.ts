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
