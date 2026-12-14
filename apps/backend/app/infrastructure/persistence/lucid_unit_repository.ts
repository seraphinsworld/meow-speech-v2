import db from '@adonisjs/lucid/services/db'
import { unitDefinitions } from '../../domain/units/unit_definitions.js'
import { Unit } from '../../domain/units/unit.js'
import type { UnitRepository, UserUnitVocabulary } from '../../domain/units/unit_repository.js'
import { loadUnitWordBank } from './unit_word_bank.js'

type UnitProgressRow = {
  unit_id: number
  levels_completed: number
  completed_rounds: number
}

export class LucidUnitRepository implements UnitRepository {
  async userUnits(userId: number): Promise<Unit[]> {
    const user = await db.from('users').where('id', userId).select('max_level').first()
    const progressRows = (await db
      .from('user_unit_progress')
      .select('unit_id', 'levels_completed', 'completed_rounds')
      .where('user_id', userId)) as UnitProgressRow[]
    const levelsCompletedByUnitId = new Map(
      progressRows.map((progress) => [
        progress.unit_id,
        Math.min(
          15,
          Math.max(Number(progress.levels_completed), Number(progress.completed_rounds))
        ),
      ])
    )

    return unitDefinitions.map((definition, index) => {
      const previousDefinition = unitDefinitions[index - 1]
      const previousUnitHasCompletedLevel = previousDefinition
        ? (levelsCompletedByUnitId.get(previousDefinition.id) ?? 0) >= 3
        : null

      const unit = new Unit(
        definition,
        levelsCompletedByUnitId.get(definition.id) ?? 0,
        previousUnitHasCompletedLevel,
        user?.max_level ?? null
      )
      return unit
    })
  }

  async userVocabulary(userId: number): Promise<UserUnitVocabulary[]> {
    const progressRows = (await db
      .from('user_unit_progress')
      .select('unit_id', 'levels_completed', 'completed_rounds')
      .where('user_id', userId)) as UnitProgressRow[]
    const levelsCompletedByUnitId = new Map(
      progressRows.map((progress) => [
        Number(progress.unit_id),
        Math.min(
          15,
          Math.max(Number(progress.levels_completed), Number(progress.completed_rounds))
        ),
      ])
    )
    const storedWords = (await db
      .from('user_unit_words')
      .select('unit_id', 'word', 'state')
      .where('user_id', userId)
      .whereIn('state', ['learning', 'known'])) as Array<{
      unit_id: number
      word: string
      state: 'learning' | 'known'
    }>
    const wordsByUnit = new Map<number, Map<string, 'learning' | 'known'>>()
    for (const row of storedWords) {
      const unitId = Number(row.unit_id)
      const byWord = wordsByUnit.get(unitId) ?? new Map()
      byWord.set(row.word.toLocaleLowerCase(), row.state)
      wordsByUnit.set(unitId, byWord)
    }

    return Promise.all(
      unitDefinitions.map(async (definition, index): Promise<UserUnitVocabulary> => {
        const previous = unitDefinitions[index - 1]
        const unit = new Unit(
          definition,
          levelsCompletedByUnitId.get(definition.id) ?? 0,
          previous ? (levelsCompletedByUnitId.get(previous.id) ?? 0) >= 3 : null
        )
        if (!unit.isActive) return { id: definition.id, locked: true }

        const progress = wordsByUnit.get(definition.id) ?? new Map()
        const bank = await loadUnitWordBank(definition)
        return {
          id: definition.id,
          position: definition.position,
          locked: false,
          title: definition.title,
          slug: definition.slug,
          activePhonemes: [...definition.activePhonemes],
          knownWords: bank
            .filter(({ word }) => progress.get(word.toLocaleLowerCase()) === 'known')
            .map(({ word, ipa }) => ({ word, ipa })),
          learningWords: bank
            .filter(({ word }) => progress.get(word.toLocaleLowerCase()) === 'learning')
            .map(({ word, ipa }) => ({ word, ipa })),
        }
      })
    )
  }
}
