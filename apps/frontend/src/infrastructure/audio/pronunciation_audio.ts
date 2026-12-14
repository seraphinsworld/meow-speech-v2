import type { PronunciationVoice } from '../../domain/models/user_settings'

export function pronunciationAudioUrl(word: string, voice: PronunciationVoice = 'en-US') {
  if (voice === 'en-GB' && word.toLowerCase().endsWith('t')) return null
  return `/pronunciations/${voice}/${encodeURIComponent(word)}.mp3`
}

export function pronunciationPreviewUrl(voice: PronunciationVoice = 'en-US') {
  return `/pronunciations/previews/${voice}.mp3?v=2`
}
