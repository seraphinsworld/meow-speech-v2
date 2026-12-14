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
    for (const [method, suffix] of [
      ['get', ''],
      ['get', path],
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
    const mistakes = failed.questions.slice(0, 3).map((question) => ({
      questionId: question.id,
      word: question.vocabularyWord,
      correct: false,
    }))
    const submit = (results: typeof mistakes) =>
      learner('post', 'units/1/levels/1/complete').json({ sessionId: failed.sessionId, results })
    ;(await submit(mistakes.slice(0, 2))).assertStatus(422)
    const failure = await submit(mistakes)
    failure.assertStatus(200)
    assert.equal(failure.body().data.levelsCompleted, 0)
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

    const history = await admin('get', path)
    history.assertStatus(200)
    assert.lengthOf(history.body().data.sessions, 5)
    assert.equal(history.body().data.sessions[0].outcome, 'completed')
    assert.equal(history.body().data.sessions[4].outcome, 'failed')
    assert.deepEqual(history.body().data.sessions[4].mistakes, mistakes.map(({ word }) => word))
    assert.lengthOf(history.body().data.sessions[1].mistakes, 1)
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
