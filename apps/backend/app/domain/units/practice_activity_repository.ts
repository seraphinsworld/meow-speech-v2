import db from '@adonisjs/lucid/services/db'
import { practiceActivity } from './practice_activity.js'

export async function getPracticeActivity(userId: number) {
  const rounds = await db
    .from('unit_round_sessions')
    .where('user_id', userId)
    .whereIn('state', ['completed', 'failed'])
    .whereNotNull('completed_at')
    .select('completed_at', 'state')
  return practiceActivity(rounds)
}
