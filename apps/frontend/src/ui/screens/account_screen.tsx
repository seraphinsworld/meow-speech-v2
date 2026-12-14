import { PracticeCalendar } from '../components/practice_calendar'
import { PageShell } from '../components/page_shell'
import { Link } from 'react-router'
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
    const current = units.filter((unit) => unit.isActive).sort((a, b) => b.position - a.position)[0]
    return [...units]
      .sort((a, b) => b.position - a.position)
      .map((unit) => ({
        level: unit.position,
        unitId: unit.id,
        phonemes: unit.activePhonemes,
        mastery: Math.min(
          3,
          Math.floor(Math.max(0, unit.levelsCompleted - 1) / 5) + 1
        ) as LevelMapEntry['mastery'],
        steps: (unit.levelsCompleted === 0
          ? 0
          : ((Math.min(15, unit.levelsCompleted) - 1) % 5) + 1) as LevelMapEntry['steps'],
        locked: !unit.isActive,
        current: unit.position === current?.position,
      }))
  }, [units])
  if (isLoading || error || !units.length)
    return (
      <PageShell
        title={`Bonjour${user.fullName ? `, ${user.fullName}` : ''} !`}
        eyebrow="TON PARCOURS"
        header={
          <header className="page-header">
            <Link to="/settings">Paramètres</Link>
          </header>
        }
      >
        <p className="page-notice" role={error ? 'alert' : 'status'}>
          {isLoading
            ? 'Chargement des unités…'
            : error
              ? 'Impossible de charger les unités.'
              : 'Aucune unité disponible pour le moment.'}
        </p>
      </PageShell>
    )
  return (
    <HomeScreen
      levels={levels}
      title="Ton parcours"
      settingsHref="/settings?calendrier=1"
      activityBadge={<PracticeCalendar userId={user.id} variant="badge" />}
      onSelectLevel={(entry) => navigate(`/levels/${entry.unitId ?? entry.level}/session`)}
    />
  )
}
