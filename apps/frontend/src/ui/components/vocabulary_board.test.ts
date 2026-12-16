import { describe, expect, it } from 'vitest'
import {
  compareVocabularyWords,
  isReadyToAdvance,
  vocabularyColumn,
  type VocabularyWord,
} from './vocabulary_board'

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

it('renders inline dates in Paris time with the original instant and readiness', async () => {
  const { createElement } = await import('react')
  const { renderToStaticMarkup } = await import('react-dom/server')
  const { VocabularyBoard } = await import('./vocabulary_board')
  const html = renderToStaticMarkup(
    createElement(VocabularyBoard, {
      studentName: 'Élève',
      words: [
        { ...word, lastReviewedAt: 0, nextDueAt: Date.parse('2026-01-15T12:00:00Z') },
        { ...word, id: 2, lastReviewedAt: 0, nextDueAt: Date.parse('2099-07-15T12:00:00Z') },
      ],
    })
  )
  expect(html).not.toContain('<dialog')
  expect(html).not.toContain('Ouvrir le Kanban')
  expect(html).toContain('dateTime="2026-01-15T12:00:00.000Z" data-ready="true"')
  expect(html).toContain('13:00')
  expect(html).toContain('dateTime="2099-07-15T12:00:00.000Z" data-ready="false"')
  expect(html).toContain('14:00')
})

it('sorts ready words first, then by due date, with undated words last', () => {
  const reviewed = { ...word, lastReviewedAt: 50 }
  const entries = [
    { ...word, id: 1, nextDueAt: 20 },
    { ...reviewed, id: 2, nextDueAt: now + 50 },
    { ...reviewed, id: 3, nextDueAt: now },
    { ...reviewed, id: 4, nextDueAt: 100 },
    { ...reviewed, id: 5, nextDueAt: null },
  ]
  expect(entries.sort((a, b) => compareVocabularyWords(a, b, now)).map(({ id }) => id)).toEqual([
    4, 3, 1, 2, 5,
  ])
})
