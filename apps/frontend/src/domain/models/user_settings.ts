export type PronunciationVoice = 'en-US' | 'en-GB'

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
