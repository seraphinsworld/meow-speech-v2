import type { PronunciationVoice } from '../../domain/models/user_settings'

export function pronunciationAudioUrl(word: string, voice: PronunciationVoice = 'en-US') {
  return `/pronunciations/${voice}/${encodeURIComponent(word)}.mp3`
}
