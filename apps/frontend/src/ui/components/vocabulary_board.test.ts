import { describe, expect, it } from 'vitest'
import { vocabularyColumn, type VocabularyWord } from './vocabulary_board'

const now = 1_000
const word: VocabularyWord = {
  id: 1,
  word: 'cat',
  state: 'learning',
  unit: 'Niveau 1',
  step: 0,
  nextDueAt: 100,
  lastReviewedAt: null,
}

describe('vocabulary Kanban', () => {
  it('distinguishes an introduced word from an actual due review', () => {
    expect(vocabularyColumn(word, now)).toBe('start')
    expect(vocabularyColumn({ ...word, lastReviewedAt: 50 }, now)).toBe('ready')
  })

  it('moves a word into the review queue at its exact deadline', () => {
    const waiting = { ...word, lastReviewedAt: 100, nextDueAt: now }
    expect(vocabularyColumn({ ...waiting, step: 1 }, now - 1)).toBe('hour')
    expect(vocabularyColumn({ ...waiting, step: 2 }, now - 1)).toBe('day')
    expect(vocabularyColumn({ ...waiting, step: 2 }, now)).toBe('ready')
    expect(vocabularyColumn({ ...waiting, state: 'known' }, now)).toBe('known')
  })
})
