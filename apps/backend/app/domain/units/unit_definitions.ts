import type { UnitDefinition } from './unit.js'

const learningCapacity = 42
const createUnitDefinition = (
  id: number,
  position: number,
  slug: string,
  title: string,
  activePhonemes: string[]
): UnitDefinition => ({
  id,
  position,
  slug,
  title,
  activePhonemes,
  totalLevels: 15,
  learningCapacity,
  wordBankCsvPath: `content/units/unit-${String(position).padStart(2, '0')}.csv`,
})

/**
 * Shared V2 curriculum metadata; progression is stored separately per learner.
 * IDs 16-27 keep existing records and active sessions for the retired curriculum
 * intact. Position is the learner-facing order and maps to the CSV filename.
 */
export const unitDefinitions: UnitDefinition[] = [
  createUnitDefinition(1, 1, 'niveau-1', 'Sheep vs ship', ['i', 'ɪ']),
  createUnitDefinition(2, 2, 'niveau-2', 'Bed and about', ['ɛ', 'ə']),
  createUnitDefinition(3, 3, 'niveau-3', 'Play, bike and boy', ['eɪ', 'aɪ', 'ɔɪ']),
  createUnitDefinition(4, 4, 'niveau-4', 'Shy and child', ['ʃ', 'tʃ']),
  createUnitDefinition(5, 5, 'niveau-5', 'Vision and jump', ['ʒ', 'dʒ']),
  createUnitDefinition(6, 6, 'niveau-6', 'Out, go and food', ['aʊ', 'oʊ', 'u']),
  createUnitDefinition(7, 7, 'niveau-7', 'N and ng', ['n', 'ŋ']),
  createUnitDefinition(8, 8, 'niveau-8', 'Cat and bed', ['æ', 'ɛ']),
  createUnitDefinition(9, 9, 'niveau-9', 'Book and boot', ['ʊ', 'u']),
  createUnitDefinition(10, 10, 'niveau-10', 'Thought and father', ['ɔ', 'ɑ']),
  createUnitDefinition(11, 11, 'niveau-11', 'Y and ee', ['i', 'j']),
  createUnitDefinition(12, 12, 'niveau-12', 'This and think', ['ð', 'θ']),
]
