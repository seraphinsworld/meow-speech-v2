import type { ProgressSteps } from "./MasteryButton";

// Five identical arcs, separated by an eight-degree gap.
const segments = Array.from({ length: 5 }, (_, index) => {
  const point = (degrees: number) => {
    const radians = (degrees * Math.PI) / 180;
    return `${60 + 55 * Math.cos(radians)} ${60 + 55 * Math.sin(radians)}`;
  };
  const start = -86 + index * 72;
  return `M${point(start)}A55 55 0 0 1 ${point(start + 64)}`;
});

/** Decorative only: the parent button provides the accessible progress label. */
export function ProgressRing({ steps }: { steps: ProgressSteps }) {
  return (
    <svg
      className="mc-ring"
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      {segments.map((path, index) => (
        <path
          key={index}
          className={`mc-segment${index < steps ? " is-complete" : ""}`}
          d={path}
        />
      ))}
    </svg>
  );
}
