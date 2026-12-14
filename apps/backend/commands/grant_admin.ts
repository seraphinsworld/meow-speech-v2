import { BaseCommand, args } from '@adonisjs/core/ace'

export default class GrantAdmin extends BaseCommand {
  static commandName = 'admin:grant'
  static description = 'Grant administration access to one existing account, by exact email'
  static options = { startApp: true }

  @args.string()
  declare email: string

  async run() {
    const { default: db } = await import('@adonisjs/lucid/services/db')
    const updated = await db
      .from('users')
      .where('email', this.email.trim())
      .update({ is_admin: true })
    if (!updated) {
      this.logger.error('No account with that exact email.')
      this.exitCode = 1
      return
    }
    this.logger.success('Administration access granted.')
  }
}
