import { getPracticeActivity } from '../domain/units/practice_activity_repository.js'
import UserTransformer from '#transformers/user_transformer'
import type { HttpContext } from '@adonisjs/core/http'

export default class ProfileController {
  async activity({ auth, response }: HttpContext) {
    return response.ok({ data: await getPracticeActivity(auth.getUserOrFail().id) })
  }

  async show({ auth, serialize }: HttpContext) {
    return serialize(UserTransformer.transform(auth.getUserOrFail()))
  }
}
