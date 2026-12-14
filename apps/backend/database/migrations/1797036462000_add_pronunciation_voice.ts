import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('user_settings', (table) => {
      table.string('pronunciation_voice', 5).notNullable().defaultTo('en-US')
    })
  }

  async down() {
    this.schema.alterTable('user_settings', (table) => {
      table.dropColumn('pronunciation_voice')
    })
  }
}
