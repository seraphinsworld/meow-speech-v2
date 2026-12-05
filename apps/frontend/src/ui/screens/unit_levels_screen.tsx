import { useMemo } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import {
  isLevelActive,
  isLevelCompleted,
  isLevelPlayable,
  isUnitActive,
} from '../../domain/models/units.ts'
import { useUnits } from '../../application/use_units.ts'
import { LevelMap, type LevelMapEntry } from '../approved'
import '../approved/components/HomeScreen/HomeScreen.scss'

type Props = { onLogout: () => void; isLoggingOut: boolean }
export function UnitLevelsScreen(_props: Props) {
  const { unitId } = useParams<{ unitId: string }>()
  const { units, isLoading, error } = useUnits()
  const navigate = useNavigate()
  const unit = units.find((candidate) => candidate.id === Number(unitId))
  const levels = useMemo<LevelMapEntry[]>(
    () =>
      unit
        ? Array.from({ length: unit.totalLevels }, (_, index) => {
            const level = unit.totalLevels - index
            return {
              level,
              mastery: 1,
              steps: isLevelCompleted(unit, level) ? 5 : 0,
              current: isLevelActive(unit, level),
              locked: !isLevelPlayable(unit, level),
            }
          })
        : [],
    [unit]
  )
  if (isLoading || error)
    return (
      <main className="units-state">
        <Link to="/">Retour aux unités</Link>
        <p role={error ? 'alert' : 'status'}>
          {error ? 'Impossible de charger les niveaux.' : 'Chargement des niveaux…'}
        </p>
      </main>
    )
  if (!unit || !isUnitActive(unit)) return <Navigate to="/" replace />
  return (
    <main className="home-screen">
      <header className="home-header">
        <Link className="app-map-back" to="/">
          ← Unités
        </Link>
        <div className="home-topline">
          <h1>{unit.title}</h1>
          <Link className="home-settings" to="/settings" aria-label="Ouvrir les paramètres">
            ⚙
          </Link>
        </div>
        <p className="app-map-caption">
          {unit.levelsCompleted} / {unit.totalLevels} niveaux terminés
        </p>
      </header>
      <LevelMap
        levels={levels}
        onSelect={(entry) => navigate(`/units/${unit.id}/levels/${entry.level}`)}
      />
    </main>
  )
}
