import { describe, expect, it } from 'vitest'
import { isReadyToAdvance, vocabularyColumn, type VocabularyWord } from './vocabulary_board'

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
  it('distinguishes a first review from a review that can advance a word', () => {
    expect(vocabularyColumn(word)).toBe('start')
    expect(isReadyToAdvance(word, now)).toBe(false)
    expect(isReadyToAdvance({ ...word, lastReviewedAt: 50 }, now)).toBe(true)
  })

  it('highlights a word at its deadline without changing its learning column', () => {
    const waiting = { ...word, lastReviewedAt: 100, nextDueAt: now }
    for (const [step, column] of [
      [0, 'start'],
      [1, 'hour'],
      [2, 'day'],
    ] as const) {
      const current = { ...waiting, step }
      expect(isReadyToAdvance(current, now - 1)).toBe(false)
      expect(isReadyToAdvance(current, now)).toBe(true)
      expect(vocabularyColumn(current)).toBe(column)
    }
    const known = { ...waiting, state: 'known' } as const
    expect(vocabularyColumn(known)).toBe('known')
    expect(isReadyToAdvance(known, now)).toBe(false)
  })
})
