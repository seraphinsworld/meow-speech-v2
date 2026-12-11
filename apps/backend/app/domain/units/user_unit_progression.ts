import { unitDefinitions } from './unit_definitions.js'
import { Unit, type UnitDefinition } from './unit.js'

export function createUserUnitProgression(
  definition: UnitDefinition,
  completedLevels: ReadonlyMap<number, number>
): Unit {
  const definitionIndex = unitDefinitions.findIndex((unit) => unit.id === definition.id)
  const previousUnit = definitionIndex > 0 ? unitDefinitions[definitionIndex - 1] : undefined
  const previousUnitHasCompletedLevel = previousUnit
    ? (completedLevels.get(previousUnit.id) ?? 0) >= 3
    : null

  return new Unit(
    definition,
    completedLevels.get(definition.id) ?? 0,
    previousUnitHasCompletedLevel
  )
}
