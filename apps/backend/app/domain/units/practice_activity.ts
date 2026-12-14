import { DateTime } from 'luxon'

export const practiceZone = 'Europe/Brussels'

export function practiceActivity(
  rounds: { completed_at: string; state: string }[],
  now = DateTime.now()
) {
  const localToday = now.setZone(practiceZone).startOf('day')
  const today = localToday.toISODate()!
  const days: Record<string, number> = {}
  for (const round of rounds) {
    const day = DateTime.fromSQL(round.completed_at, { zone: 'utc' })
      .setZone(practiceZone)
      .toISODate()
    if (!day || day > today) continue
    days[day] = (days[day] ?? 0) + Number(round.state === 'completed')
  }
  let cursor = today in days ? localToday : localToday.minus({ days: 1 })
  let streak = 0
  while (cursor.toISODate()! in days) {
    streak++
    cursor = cursor.minus({ days: 1 })
  }
  return { today, streak, days }
}
