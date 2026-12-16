import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import { getPracticeActivity } from '../domain/units/practice_activity_repository.js'
import { createStudentValidator } from '#validators/user'
import db from '@adonisjs/lucid/services/db'
import { unitDefinitions } from '../domain/units/unit_definitions.js'
import type { LevelResult } from '../domain/units/level_repository.js'
import type { LevelQuestion } from '../domain/units/level_question_builder.js'

function questionType(questionId: string): LevelQuestion['type'] | null {
  // Historical results store generated IDs, whose prefix identifies the exercise.
  switch (/^(write|missing|mistake)-\d+-.+$/u.exec(questionId)?.[1]) {
    case 'write':
      return 'write_whole'
    case 'missing':
      return 'missing_phoneme'
    case 'mistake':
      return 'find_mistake'
    default:
      return null
  }
}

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

  async activity({ params, response }: HttpContext) {
    const student = await db
      .from('users')
      .select('id')
      .where({ id: Number(params.id), is_admin: false })
      .first()
    if (!student) return response.notFound()
    return response.ok({ data: await getPracticeActivity(student.id) })
  }

  async show({ params, request, response }: HttpContext) {
    const student = await db
      .from('users')
      .where({ id: Number(params.id), is_admin: false })
      .first()
    if (!student) return response.notFound()
    const before = Number(request.input('before', Number.MAX_SAFE_INTEGER))
    if (!Number.isSafeInteger(before) || before < 1) return response.badRequest()
    const [rounds, words] = await Promise.all([
      db
        .from('unit_round_sessions')
        .select('id', 'unit_id', 'level', 'completed_at', 'question_results', 'state')
        .where('user_id', student.id)
        .whereIn('state', ['completed', 'failed'])
        .where('id', '<', before)
        .orderBy('id', 'desc')
        .limit(31),
      db
        .from('user_unit_words')
        .select('id', 'unit_id', 'word', 'state', 'step', 'next_due_at', 'last_reviewed_at')
        .where('user_id', student.id)
        .whereIn('state', ['known', 'learning'])
        .orderBy('word')
        .orderBy('unit_id'),
    ])
    return response.ok({
      data: {
        vocabulary: words.map((row) => {
          const unit = unitDefinitions.find(({ id }) => id === row.unit_id)
          return {
            id: row.id,
            word: row.word,
            state: row.state,
            step: Number(row.step),
            nextDueAt: row.next_due_at == null ? null : Number(row.next_due_at),
            lastReviewedAt: row.last_reviewed_at == null ? null : Number(row.last_reviewed_at),
            unit: unit ? `Niveau ${unit.position}` : `Ancienne unité ${row.unit_id}`,
          }
        }),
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
            answers:
              results?.map(({ questionId, word, correct }) => ({
                questionId,
                word,
                correct,
                type: questionType(questionId),
              })) ?? null,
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
