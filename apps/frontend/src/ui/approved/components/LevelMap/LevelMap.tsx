import { useLayoutEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { MasteryButton, type MasteryTier, type ProgressSteps } from "../MasteryButton/MasteryButton";
import "./LevelMap.scss";

export interface LevelMapEntry {
  level: number;
  /** Optional API identifier when the displayed level differs from its stored ID. */
  unitId?: number;
  phonemes?: readonly string[];
  mastery: MasteryTier;
  steps: ProgressSteps;
  current?: boolean;
  locked?: boolean;
}

export interface LevelMapProps {
  /** Entries are rendered from highest at the top to level 1 at the bottom. */
  levels: readonly LevelMapEntry[];
  onSelect?: (level: LevelMapEntry) => void;
}

/** Ascending, scrollable level path composed from the existing mastery buttons. */
export function LevelMap({ levels, onSelect }: LevelMapProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const trailRef = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const stage = stageRef.current;
    const list = listRef.current;
    const trail = trailRef.current;
    if (!viewport || !stage || !list || !trail) return;

    const drawTrail = () => {
      const bounds = stage.getBoundingClientRect();
      trail.ownerSVGElement?.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
      const points = Array.from(list.querySelectorAll<HTMLElement>("[data-map-level]"))
        .map((node) => {
          const rect = node.getBoundingClientRect();
          return {
            x: rect.left + rect.width / 2 - bounds.left,
            y: rect.top + rect.height / 2 - bounds.top,
          };
        });
      const path = points.reduce((result, point, index) => {
        if (index === 0) return `M${point.x} ${point.y}`;
        const previous = points[index - 1];
        const middle = (previous.y + point.y) / 2;
        return `${result} C${previous.x} ${middle} ${point.x} ${middle} ${point.x} ${point.y}`;
      }, "");
      trail.setAttribute("d", path);
    };

    drawTrail();
    const observer = new ResizeObserver(drawTrail);
    observer.observe(list);
    window.addEventListener("resize", drawTrail);

    const current = list.querySelector<HTMLElement>('[data-current-level="true"]');
    if (current) {
      const currentTop = current.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
      viewport.scrollTop += currentTop - (viewport.clientHeight - current.offsetHeight) / 2;
    }
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", drawTrail);
    };
  }, [levels]);

  return (
    <div className="lm-viewport" ref={viewportRef}>
      <div className="lm-stage" ref={stageRef}>
        <svg className="lm-trail" aria-hidden="true" focusable="false">
          <path ref={trailRef} />
        </svg>
        <ol className="lm-list" ref={listRef} reversed aria-label="Parcours de niveaux, du plus haut au niveau 1">
          {levels.map((entry) => {
            const offset = [0, 20, 2, -18][(entry.level - 1) % 4];
            const style = { "--lm-offset": `${offset}%` } as CSSProperties & { "--lm-offset": string };
            return (
              <li className="lm-item" key={entry.level}>
                <MasteryButton
                  className="lm-node"
                  data-map-level={entry.level}
                  data-current-level={entry.current ? "true" : undefined}
                  style={style}
                  level={entry.level}
                  mastery={entry.mastery}
                  steps={entry.steps}
                  phonemes={entry.phonemes}
                  current={entry.current}
                  disabled={entry.locked}
                  onClick={() => onSelect?.(entry)}
                />
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
