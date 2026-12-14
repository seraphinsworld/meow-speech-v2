import type { ReactNode } from "react";
import { LevelMap, type LevelMapEntry } from "../LevelMap/LevelMap";
import "./HomeScreen.scss";

export interface HomeScreenProps {
  /** Highest level first; the parent owns progression and locked states. */
  levels: readonly LevelMapEntry[];
  settingsHref: string;
  activityBadge?: ReactNode;
  onSelectLevel?: (level: LevelMapEntry) => void;
  title?: string;
}

/** Approved compact home screen; stars scroll with the levels. No demo data or routing. */
export function HomeScreen({ levels, settingsHref, activityBadge, onSelectLevel, title = "Ton parcours" }: HomeScreenProps) {
  return (
    <main className="home-screen">
      <header className="home-header">
        <div className="home-topline">
          <h1>{title}</h1>
          <div className="practice-header-actions">
          {activityBadge}
          <a className="home-settings" href={settingsHref} aria-label="Ouvrir les paramètres" title="Paramètres">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.32 1.917 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.32 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.916 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831 2.34 2.34 0 0 1 2.33-4.033 2.34 2.34 0 0 0 3.32-1.916" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </a>
          </div>
        </div>
      </header>
      <LevelMap levels={levels} onSelect={onSelectLevel} />
    </main>
  );
}
