import { test } from '@japa/runner'
import User from '#models/user'
import { defaultUserSettings } from '../../app/domain/settings/user_settings.js'

test('pronunciation choice persists per account and survives older clients', async ({
  assert,
  client,
}) => {
  const first = await User.create({ email: 'voice-one@example.test', password: 'Test-pass-2026' })
  const second = await User.create({ email: 'voice-two@example.test', password: 'Test-pass-2026' })
  try {
    const firstToken = await User.accessTokens.create(first)
    const secondToken = await User.accessTokens.create(second)
    const bearer = firstToken.value!.release()
    const request = (method: string, token = bearer) =>
      client.request('/api/v1/account/settings', method).header('Authorization', 'Bearer ' + token)
    const original = await request('GET')
    original.assertStatus(200)
    assert.equal(original.body().data.pronunciationVoice, 'en-US')
    const invalid = await request('PUT').json({
      ...defaultUserSettings,
      pronunciationVoice: 'en-AU',
    })
    invalid.assertStatus(422)
    const save = await request('PUT').json({ ...defaultUserSettings, pronunciationVoice: 'en-GB' })
    save.assertStatus(200)
    const old = { ...defaultUserSettings, pronunciationVoice: undefined, autoValidate: false }
    const updated = await request('PUT').json(old)
    updated.assertStatus(200)
    const saved = await request('GET')
    assert.equal(saved.body().data.pronunciationVoice, 'en-GB')
    assert.isFalse(saved.body().data.autoValidate)
    const other = await request('GET', secondToken.value!.release())
    assert.equal(other.body().data.pronunciationVoice, 'en-US')
    for (const pronunciationVoice of ['us-m', 'gb-f'] as const) {
      const saveNew = await request('PUT').json({ ...defaultUserSettings, pronunciationVoice })
      saveNew.assertStatus(200)
      const readNew = await request('GET')
      assert.equal(
        readNew.body().data.pronunciationVoice,
        pronunciationVoice === 'gb-f' ? 'en-GB' : pronunciationVoice
      )
    }
  } finally {
    await first.delete()
    await second.delete()
  }
})
