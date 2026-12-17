import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import { Unit } from '../../app/domain/units/unit.js'
import { unitDefinitions } from '../../app/domain/units/unit_definitions.js'
import { createUserUnitProgression } from '../../app/domain/units/user_unit_progression.js'
import {
  ensureUnitProgress,
  loadCompletedLevels,
  recordLevelCompletion,
  loadUnitProgress,
} from '../../app/infrastructure/persistence/unit_progress_store.js'

test('next learning level unlocks after exactly three sessions', ({ assert }) => {
  assert.lengthOf(unitDefinitions, 12)
  for (const count of [0, 1, 2, 3, 15]) {
    const unit = createUserUnitProgression(
      unitDefinitions[1],
      new Map([[unitDefinitions[0].id, count]])
    )
    assert.equal(unit.isActive, count >= 3)
    assert.equal(unit.canPlayLevel(1), count >= 3)
  }
})
test('replays add one step and maximum mastery remains playable', ({ assert }) => {
  let unit = new Unit(unitDefinitions[0], 0, null)
  for (let count = 1; count <= 18; count++) {
    unit = unit.completeLevel(1)
    assert.equal(unit.levelsCompleted, Math.min(15, count))
    assert.isTrue(unit.isActive)
    assert.isTrue(unit.canPlayLevel(unit.currentLevel))
  }
})
test('stored replays advance once per completion and preserve historical sessions', async ({
  assert,
}) => {
  const unitId = unitDefinitions[0].id
  const trx = await db.transaction()
  try {
    const [userId] = await trx.table('users').insert({
      email: 'session-test@example.test',
      password: 'unused',
      created_at: new Date().toISOString(),
    })
    await ensureUnitProgress(userId, unitId, trx)
    await trx
      .from('user_unit_progress')
      .where('user_id', userId)
      .where('unit_id', unitId)
      .update({ levels_completed: 1, completed_rounds: 6 })
    assert.equal((await loadCompletedLevels(userId, trx)).get(unitId), 6)
    assert.equal(await recordLevelCompletion(userId, unitId, 1, trx), 7)
    for (let count = 8; count <= 17; count++) {
      assert.equal(await recordLevelCompletion(userId, unitId, 1, trx), Math.min(15, count))
    }
    assert.equal((await loadUnitProgress(userId, unitId, trx))?.completed_rounds, 17)
    assert.equal((await loadCompletedLevels(userId, trx)).get(unitId), 15)
  } finally {
    await trx.rollback()
  }
})

test('real sessions unlock at three and duplicate submissions never add progress', async ({
  assert,
}) => {
  const { LucidLevelRepository } =
    await import('../../app/infrastructure/persistence/lucid_level_repository.js')
  const { LucidUnitRepository } =
    await import('../../app/infrastructure/persistence/lucid_unit_repository.js')
  const [userId] = await db
    .table('users')
    .insert({
      email: 'real-session-test@example.test',
      password: 'unused',
      created_at: new Date().toISOString(),
    })
  const sessions = new LucidLevelRepository()
  const units = new LucidUnitRepository()
  const unitId = unitDefinitions[0].id
  for (let count = 1; count <= 3; count++) {
    const session = await sessions.getLevel(userId, unitId, count)
    const results = session.questions.map((q) => ({
      questionId: q.id,
      word: q.vocabularyWord,
      correct: true,
    }))
    assert.equal(
      (await sessions.complete(userId, unitId, count, session.sessionId, results)).levelsCompleted,
      count
    )
    await assert.rejects(() => sessions.complete(userId, unitId, count, session.sessionId, results))
    const progress = await units.userUnits(userId)
    assert.equal(progress[0].levelsCompleted, count)
    assert.equal(progress[1].isActive, count === 3)
  }
  await db
    .from('user_unit_progress')
    .where('user_id', userId)
    .where('unit_id', unitId)
    .update({ levels_completed: 15, completed_rounds: 15 })
  const review = await sessions.getLevel(userId, unitId, 15)
  assert.equal(
    (
      await sessions.complete(
        userId,
        unitId,
        15,
        review.sessionId,
        review.questions.slice(0, 3).map((q) => ({ questionId: q.id, word: q.vocabularyWord, correct: false }))
      )
    ).levelsCompleted,
    15
  )
  const next = await sessions.getLevel(userId, unitId, 15)
  assert.notEqual(next.sessionId, review.sessionId)
})

test('each badge gets nine questions for its first five finished attempts', async ({ assert }) => {
  const { LucidLevelRepository } =
    await import('../../app/infrastructure/persistence/lucid_level_repository.js')
  const [userId] = await db.table('users').insert({
    email: 'intro-rounds@example.test',
    password: 'unused',
    created_at: new Date().toISOString(),
  })
  const sessions = new LucidLevelRepository()
  const unitId = unitDefinitions[0].id
  for (const [index, level] of [1, 1, 1, 2, 3].entries()) {
    const session = await sessions.getLevel(userId, unitId, level)
    assert.lengthOf(session.questions, 9)
    assert.equal((await sessions.getLevel(userId, unitId, level)).sessionId, session.sessionId)

    const failed = index < 2
    const results = (failed ? session.questions.slice(0, 3) : session.questions).map((q) => ({
      questionId: q.id,
      word: q.vocabularyWord,
      correct: !failed,
    }))
    await sessions.complete(userId, unitId, level, session.sessionId, results)
  }

  assert.lengthOf((await sessions.getLevel(userId, unitId, 4)).questions, 11)
  assert.lengthOf((await sessions.getLevel(userId, unitDefinitions[1].id, 1)).questions, 9)
})
