import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * V2 replaces the curriculum and reuses unit IDs 1-12. Existing word schedules,
 * rounds, and completions belong to the previous mapping, so start learners at
 * level 1 instead of attaching that history to different phonemes.
 */
export default class extends BaseSchema {
  async up() {
    this.defer(async (db) => {
      await db.from('unit_round_sessions').delete()
      await db.from('user_unit_words').delete()
      await db.from('user_unit_progress').delete()
    })
  }

  async down() {
    // The removed learner history cannot be reconstructed.
  }
}
