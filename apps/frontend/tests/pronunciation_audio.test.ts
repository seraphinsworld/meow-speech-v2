import { expect, test } from 'vitest'
import { pronunciationAudioUrl } from '../src/infrastructure/audio/pronunciation_audio'

test('pronunciation audio selects the requested voice and encodes exact filenames', () => {
  expect(pronunciationAudioUrl('keep')).toBe('/pronunciations/en-US/keep.mp3')
  expect(pronunciationAudioUrl('keep', 'en-GB')).toBe('/pronunciations/en-GB/keep.mp3')
  expect(pronunciationAudioUrl('keep', 'us-m')).toBe('/pronunciations/us-m/keep.mp3')
  expect(pronunciationAudioUrl('keep', 'gb-f')).toBe('/pronunciations/gb-f/keep.mp3')
  expect(pronunciationAudioUrl('Asian', 'en-GB')).toBe('/pronunciations/en-GB/Asian.mp3')
  expect(pronunciationAudioUrl('two words')).toBe('/pronunciations/en-US/two%20words.mp3')
})

test('disables Daniel clips for words ending in t without affecting other voices', () => {
  for (const word of ['it', 'get', 'ticket', 'GET']) {
    expect(pronunciationAudioUrl(word, 'en-GB')).toBeNull()
  }
  expect(pronunciationAudioUrl('get', 'en-US')).toBe('/pronunciations/en-US/get.mp3')
  expect(pronunciationAudioUrl('it', 'en-US')).toBe('/pronunciations/en-US/it.mp3')
})
