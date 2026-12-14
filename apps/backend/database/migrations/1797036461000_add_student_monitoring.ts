import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('users', (table) => {
      table.boolean('is_admin').notNullable().defaultTo(false)
      table.integer('max_level').nullable()
      table.timestamp('last_login_at').nullable()
    })
    this.schema.alterTable('unit_round_sessions', (table) => {
      table.text('question_results').nullable()
      table.index(['user_id', 'state', 'completed_at'], 'student_completed_rounds_idx')
    })
  }

  async down() {
    this.schema.alterTable('unit_round_sessions', (table) => {
      table.dropIndex(['user_id', 'state', 'completed_at'], 'student_completed_rounds_idx')
      table.dropColumn('question_results')
    })
    this.schema.alterTable('users', (table) => {
      table.dropColumn('last_login_at')
      table.dropColumn('max_level')
      table.dropColumn('is_admin')
    })
  }
}
