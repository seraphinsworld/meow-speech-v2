import { expect, test } from 'vitest'
import { pronunciationAudioUrl } from '../src/infrastructure/audio/pronunciation_audio'

test('pronunciation audio selects the requested voice and encodes exact filenames', () => {
  expect(pronunciationAudioUrl('keep')).toBe('/pronunciations/en-US/keep.mp3')
  expect(pronunciationAudioUrl('keep', 'en-GB')).toBe('/pronunciations/en-GB/keep.mp3')
  expect(pronunciationAudioUrl('Asian', 'en-GB')).toBe('/pronunciations/en-GB/Asian.mp3')
  expect(pronunciationAudioUrl('two words')).toBe('/pronunciations/en-US/two%20words.mp3')
})
