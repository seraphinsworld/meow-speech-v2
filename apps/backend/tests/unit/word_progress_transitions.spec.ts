import { test } from '@japa/runner'
import {
  applyResults,
  learningIntervals,
} from '../../app/domain/units/word_progress_transitions.js'
import type { WordProgress } from '../../app/domain/units/vocabulary_types.js'

const [fiveMinutes, oneHour, oneDay] = learningIntervals
const introducedWord: WordProgress = {
  word: 'cat',
  state: 'learning',
  step: 0,
  lastReviewedAt: null,
  nextDueAt: 0,
}

function review(word: WordProgress, now: number, correct = true) {
  return applyResults([word], [{ word: 'CAT', correct }], now)[0]
}

test('graduates a word only after the 5 min, 1 h and 24 h reviews', ({ assert }) => {
  const first = review(introducedWord, 0)
  assert.equal(first.nextDueAt, fiveMinutes)
  const second = review(first, fiveMinutes)
  assert.equal(second.step, 1)
  assert.equal(second.nextDueAt, fiveMinutes + oneHour)
  const third = review(second, fiveMinutes + oneHour)
  const finalDue = fiveMinutes + oneHour + oneDay
  assert.equal(third.step, 2)
  assert.equal(third.nextDueAt, finalDue)

  let progress = third
  for (let i = 1; i <= 37; i++) {
    progress = review(progress, third.lastReviewedAt! + i * fiveMinutes)
    assert.equal(progress.state, 'learning')
    assert.equal(progress.nextDueAt, finalDue)
  }
  assert.deepEqual(review(progress, finalDue), {
    ...progress,
    state: 'known',
    nextDueAt: null,
    lastReviewedAt: finalDue,
  })
})

test('an incorrect review sends a word back one step even before the deadline', ({ assert }) => {
  const finalStep = review(review(review(introducedWord, 0), fiveMinutes), fiveMinutes + oneHour)
  const mistakeAt = fiveMinutes + oneHour + fiveMinutes
  assert.deepEqual(review(finalStep, mistakeAt, false), {
    ...finalStep,
    step: 1,
    lastReviewedAt: mistakeAt,
    nextDueAt: mistakeAt + oneHour,
  })
})
