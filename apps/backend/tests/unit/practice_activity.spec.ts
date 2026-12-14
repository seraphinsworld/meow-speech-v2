import { test } from '@japa/runner'
import { DateTime } from 'luxon'
import { practiceActivity } from '../../app/domain/units/practice_activity.js'

test('counts practice by Brussels day and keeps yesterday’s streak alive', ({ assert }) => {
  const now = DateTime.fromISO('2026-12-15T12:00:00Z')
  if (!now.isValid) throw new Error('Invalid fixture date')
  const rounds = [
    { completed_at: '2026-12-13 22:58:00 Z', state: 'failed' },
    { completed_at: '2026-12-13 23:01:00 Z', state: 'completed' },
    { completed_at: '2026-12-14 08:00:00 Z', state: 'completed' },
  ]
  assert.deepEqual(practiceActivity(rounds, now), {
    today: '2026-12-15', streak: 2, days: { '2026-12-13': 0, '2026-12-14': 2 },
  })
  assert.equal(practiceActivity(rounds, now.plus({ days: 1 })).streak, 0)
  assert.equal(practiceActivity([...rounds, {
    completed_at: '2026-12-14 23:00:00 Z', state: 'failed',
  }], now).streak, 3)
})
