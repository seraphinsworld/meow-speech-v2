import db from '@adonisjs/lucid/services/db'
import { practiceActivity } from '../domain/units/practice_activity.js'
import UserTransformer from '#transformers/user_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
  async activity({ auth, response }: HttpContext) {
    const rounds = await db.from('unit_round_sessions')
      .where('user_id', auth.getUserOrFail().id)
      .whereIn('state', ['completed', 'failed'])
      .whereNotNull('completed_at')
      .select('completed_at', 'state')
    return response.ok({ data: practiceActivity(rounds) })
  }

  async show({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }
}
