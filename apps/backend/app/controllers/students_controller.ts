import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { createStudentValidator } from '#validators/user'
import db from '@adonisjs/lucid/services/db'
import { unitDefinitions } from '../domain/units/unit_definitions.js'
import type { LevelResult } from '../domain/units/level_repository.js'

export default class StudentsController {
  async store({ request, response }: HttpContext) {
    const { fullName, email, password } = await request.validateUsing(createStudentValidator)
    const student = await User.create({ fullName, email, password })
    return response.created({ data: { id: student.id } })
  }

  async destroy({ params, request, response }: HttpContext) {
    if (request.input('confirmation') !== 'SUPPRIMER') {
      return response.unprocessableEntity({ message: 'Confirmation de suppression requise.' })
    }
    const deleted = await db
      .from('users')
      .where({ id: Number(params.id), is_admin: false })
      .delete()
    return deleted ? response.noContent() : response.notFound()
  }

  async index({ response }: HttpContext) {
    const [students, totals] = await Promise.all([
      db
        .from('users')
        .where('is_admin', false)
        .select('id', 'full_name', 'email', 'max_level', 'last_login_at')
        .orderBy('full_name'),
      db
        .from('unit_round_sessions')
        .whereIn('state', ['completed', 'failed'])
        .select('user_id')
        .count('* as total')
        .groupBy('user_id'),
    ])
    const counts = new Map(totals.map((row) => [row.user_id, Number(row.total)]))
    return response.ok({
      data: {
        levels: unitDefinitions.map(({ position, title }) => ({ position, title })),
        students: students.map((row) => ({
          id: row.id,
          fullName: row.full_name,
          email: row.email,
          maxLevel: row.max_level,
          lastLoginAt: row.last_login_at,
          sessions: counts.get(row.id) ?? 0,
        })),
      },
    })
  }

  async show({ params, request, response }: HttpContext) {
    const student = await db
      .from('users')
      .where({ id: Number(params.id), is_admin: false })
      .first()
    if (!student) return response.notFound()
    const before = Number(request.input('before', Number.MAX_SAFE_INTEGER))
    if (!Number.isSafeInteger(before) || before < 1) return response.badRequest()
    const rounds = await db
      .from('unit_round_sessions')
      .select('id', 'unit_id', 'level', 'completed_at', 'question_results', 'state')
      .where('user_id', student.id)
      .whereIn('state', ['completed', 'failed'])
      .where('id', '<', before)
      .orderBy('id', 'desc')
      .limit(31)
    return response.ok({
      data: {
        next: rounds.length > 30 ? rounds[29].id : null,
        sessions: rounds.slice(0, 30).map((round) => {
          const unit = unitDefinitions.find(({ id }) => id === round.unit_id)
          const results = round.question_results
            ? (JSON.parse(round.question_results) as LevelResult[])
            : null
          return {
            id: round.id,
            outcome: round.state,
            title: unit
              ? `Niveau ${unit.position} · ${unit.title}`
              : `Ancienne unité ${round.unit_id}`,
            step: round.level,
            completedAt: round.completed_at,
            total: results?.length ?? null,
            mistakes: results?.filter(({ correct }) => !correct).map(({ word }) => word) ?? null,
          }
        }),
      },
    })
  }

  async update({ params, request, response }: HttpContext) {
    const maxLevel: unknown = request.input('maxLevel')
    if (maxLevel !== null && !unitDefinitions.some(({ position }) => position === maxLevel)) {
      return response.unprocessableEntity({
        message: 'Choisis un niveau du parcours ou Sans limite.',
      })
    }
    const updated = await db
      .from('users')
      .where({ id: Number(params.id), is_admin: false })
      .update({ max_level: maxLevel as number | null })
    return updated ? response.noContent() : response.notFound()
  }
}
