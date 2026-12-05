import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import type { User } from '../../domain/models/user.ts'
import { useUnits } from '../../application/use_units.ts'
import { HomeScreen, type LevelMapEntry } from '../approved'

type Props = { user: User; onLogout: () => void; isLoggingOut: boolean }
export function AccountScreen({ user }: Props) {
  const { units, isLoading, error } = useUnits()
  const navigate = useNavigate()
  const levels = useMemo<LevelMapEntry[]>(() => {
    // Suggest the highest unlocked level, including fully mastered review levels.
    const current = units.filter((unit) => unit.isActive).sort((a, b) => b.id - a.id)[0]
    return [...units]
      .sort((a, b) => b.id - a.id)
      .map((unit) => ({
        level: unit.id,
        mastery: Math.min(
          3,
          Math.floor(Math.max(0, unit.levelsCompleted - 1) / 5) + 1
        ) as LevelMapEntry['mastery'],
        steps: (unit.levelsCompleted === 0
          ? 0
          : ((Math.min(15, unit.levelsCompleted) - 1) % 5) + 1) as LevelMapEntry['steps'],
        locked: !unit.isActive,
        current: unit.id === current?.id,
      }))
  }, [units])
  if (isLoading || error || !units.length)
    return (
      <main className="units-state">
        <h1>Bonjour{user.fullName ? `, ${user.fullName}` : ''} !</h1>
        <p role={error ? 'alert' : 'status'}>
          {isLoading
            ? 'Chargement des unités…'
            : error
              ? 'Impossible de charger les unités.'
              : 'Aucune unité disponible pour le moment.'}
        </p>
        <a href="/settings">Paramètres</a>
      </main>
    )
  return (
    <HomeScreen
      levels={levels}
      title="Ton parcours"
      settingsHref="/settings"
      onSelectLevel={(entry) => navigate(`/levels/${entry.level}/session`)}
    />
  )
}
