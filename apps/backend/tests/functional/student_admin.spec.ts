/* eslint-disable @unicorn/no-await-expression-member -- concise assertions on resolved HTTP responses */
import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'
import User from '#models/user'
import type { LevelSession } from '../../app/domain/units/level_repository.js'

test('administrators manage students, enforce the course ceiling and review recorded mistakes', async ({
  assert,
  client,
}) => {
  const password = 'Test-pass-2026'
  const adminUser = await User.create({ email: 'admin-flow@example.test', password, isAdmin: true })
  const token = (await User.accessTokens.create(adminUser)).value!.release()
  const admin = (method: 'get' | 'put' | 'post' | 'delete', path = '') =>
    client
      .request('/api/v1/admin/students' + path, method.toUpperCase())
      .header('Authorization', 'Bearer ' + token)

  try {
    const details = {
      fullName: 'Élève de test',
      email: 'student-flow@example.test',
      password,
      passwordConfirmation: password,
    }
    const created = await admin('post').json(details)
    created.assertStatus(201)
    const id = created.body().data.id as number
    const path = '/' + id
    const login = await client.post('/api/v1/auth/login').json({ email: details.email, password })
    login.assertStatus(200)
    const learnerToken = login.body().data.token as string
    const learner = (method: 'get' | 'post' | 'put' | 'delete', url: string) =>
      client
        .request('/api/v1/' + url, method.toUpperCase())
        .header('Authorization', 'Bearer ' + learnerToken)

    ;(await client.get('/api/v1/admin/students')).assertStatus(401)
    ;(await client.get('/api/v1/admin/students' + path + '/activity')).assertStatus(401)
    for (const [method, suffix] of [
      ['get', ''],
      ['get', path],
      ['get', path + '/activity'],
      ['post', ''],
      ['delete', path],
      ['put', path + '/max-level'],
    ] as const) {
      ;(await learner(method, 'admin/students' + suffix)).assertStatus(403)
    }
    const list = await admin('get')
    list.assertStatus(200)
    const student = list.body().data.students.find((row: { id: number }) => row.id === id)
    assert.isString(student.lastLoginAt)
    assert.notProperty(student, 'password')
    assert.notEqual((await User.findOrFail(id)).password, password)

    const first = await learner('get', 'units/1/levels/1')
    first.assertStatus(200)
    const failed: LevelSession = first.body().data
    const wordProgress = (index: number) =>
      db.from('user_unit_words').where({
        user_id: id,
        unit_id: 1,
        word: failed.questions[index].vocabularyWord,
      })
    await wordProgress(0).update({
      step: 2,
      next_due_at: Date.now() - 60_000,
      last_reviewed_at: Date.now() - 86_460_000,
    })
    const answers = failed.questions.slice(0, 4).map((question, index) => ({
      questionId: question.id,
      word: question.vocabularyWord,
      correct: index === 0,
    }))
    const submit = (results: typeof answers) =>
      learner('post', 'units/1/levels/1/complete').json({ sessionId: failed.sessionId, results })
    ;(await submit(answers.slice(0, 3))).assertStatus(422)
    assert.equal((await wordProgress(0).firstOrFail()).state, 'learning')
    const failure = await submit(answers)
    failure.assertStatus(200)
    assert.equal(failure.body().data.levelsCompleted, 0)
    const graduated = await wordProgress(0).firstOrFail()
    assert.equal(graduated.state, 'known')
    assert.isNull(graduated.next_due_at)
    assert.isNumber((await wordProgress(1).firstOrFail()).last_reviewed_at)
    assert.isNull((await wordProgress(4).firstOrFail()).last_reviewed_at)
    ;(await submit(answers)).assertStatus(422)
    ;(await learner('get', 'units/1/levels/2')).assertStatus(404)
    const retry = await learner('get', 'units/1/levels/1')
    retry.assertStatus(200)
    assert.notEqual(retry.body().data.sessionId, failed.sessionId)

    for (let step = 1; step <= 3; step++) {
      const sessionResponse = await learner('get', 'units/1/levels/' + step)
      sessionResponse.assertStatus(200)
      const session: LevelSession = sessionResponse.body().data
      const result = await learner('post', 'units/1/levels/' + step + '/complete').json({
        sessionId: session.sessionId,
        results: session.questions.map((q, i) => ({
          questionId: q.id,
          word: q.vocabularyWord,
          correct: i !== 0,
        })),
      })
      result.assertStatus(200)
    }

    const second = await learner('get', 'units/2/levels/1')
    second.assertStatus(200)
    const active: LevelSession = second.body().data
    ;(await admin('put', path + '/max-level').json({ maxLevel: 99 })).assertStatus(422)
    ;(await admin('put', path + '/max-level').json({ maxLevel: 1 })).assertStatus(204)
    const units = await learner('get', 'units')
    units.assertStatus(200)
    assert.isFalse(units.body().data[1].isActive)
    ;(await learner('get', 'units/2/levels/1')).assertStatus(404)
    const completion = {
      sessionId: active.sessionId,
      results: active.questions.map((q) => ({
        questionId: q.id,
        word: q.vocabularyWord,
        correct: true,
      })),
    }
    ;(await learner('post', 'units/2/levels/1/complete').json(completion)).assertStatus(404)
    ;(await admin('put', path + '/max-level').json({ maxLevel: null })).assertStatus(204)
    ;(await learner('post', 'units/2/levels/1/complete').json(completion)).assertStatus(200)

    const activity = await admin('get', path + '/activity')
    activity.assertStatus(200)
    const personalActivity = await learner('get', 'account/activity')
    personalActivity.assertStatus(200)
    assert.deepEqual(activity.body().data, personalActivity.body().data)
    assert.equal(activity.body().data.days[activity.body().data.today], 4)
    ;(await admin('get', '/' + adminUser.id + '/activity')).assertStatus(404)

    const history = await admin('get', path)
    history.assertStatus(200)
    const { sessions, vocabulary } = history.body().data
    const storedKnownWord = await wordProgress(0).firstOrFail()
    assert.includeDeepMembers(vocabulary, [
      {
        id: graduated.id,
        word: graduated.word,
        state: 'known',
        unit: 'Niveau 1',
        step: 2,
        nextDueAt: null,
        lastReviewedAt: storedKnownWord.last_reviewed_at,
      },
    ])
    assert.isTrue(vocabulary.some((word: { state: string }) => word.state === 'learning'))
    assert.isFalse(vocabulary.some((word: { state: string }) => word.state === 'unseen'))
    assert.lengthOf(sessions, 5)
    assert.equal(sessions[0].outcome, 'completed')
    assert.deepEqual(
      sessions[0].answers,
      active.questions.map((q) => ({
        questionId: q.id,
        word: q.vocabularyWord,
        correct: true,
        type: q.type,
      }))
    )
    assert.equal(sessions[4].outcome, 'failed')
    assert.deepEqual(
      sessions[4].mistakes,
      answers.filter(({ correct }) => !correct).map(({ word }) => word)
    )
    assert.deepEqual(
      sessions[4].answers,
      answers.map((result, index) => ({ ...result, type: failed.questions[index].type }))
    )
    assert.lengthOf(sessions[1].mistakes, 1)

    await db
      .from('unit_round_sessions')
      .where('id', sessions[0].id)
      .update({
        question_results: JSON.stringify([{ questionId: 'legacy-id', word: 'cat', correct: true }]),
      })
    await db
      .from('unit_round_sessions')
      .where('id', sessions[1].id)
      .update({ question_results: null })
    const legacy = await admin('get', path)
    legacy.assertStatus(200)
    assert.deepEqual(legacy.body().data.sessions[0].answers, [
      { questionId: 'legacy-id', word: 'cat', correct: true, type: null },
    ])
    assert.isNull(legacy.body().data.sessions[1].answers)
    ;(await admin('delete', path).json({ confirmation: 'non' })).assertStatus(422)
    ;(await admin('delete', '/' + adminUser.id).json({ confirmation: 'SUPPRIMER' })).assertStatus(
      404
    )
    ;(await admin('delete', path).json({ confirmation: 'SUPPRIMER' })).assertStatus(204)
    ;(await learner('get', 'account/profile')).assertStatus(401)
    for (const table of ['unit_round_sessions', 'user_unit_words', 'user_unit_progress']) {
      assert.isNull(await db.from(table).where('user_id', id).first())
    }
  } finally {
    await db.from('users').whereIn('email', [adminUser.email, 'student-flow@example.test']).delete()
  }
})
