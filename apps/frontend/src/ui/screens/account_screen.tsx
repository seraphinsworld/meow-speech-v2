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
    const current = units.find((unit) => unit.isActive && unit.levelsCompleted < unit.totalLevels)
    return [...units]
      .sort((a, b) => b.id - a.id)
      .map((unit) => ({
        level: unit.id,
        mastery: 1,
        steps: Math.min(
          5,
          Math.max(0, Math.floor((unit.levelsCompleted / Math.max(1, unit.totalLevels)) * 5))
        ) as LevelMapEntry['steps'],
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
      onSelectLevel={(entry) => navigate(`/units/${entry.level}`)}
    />
  )
}
