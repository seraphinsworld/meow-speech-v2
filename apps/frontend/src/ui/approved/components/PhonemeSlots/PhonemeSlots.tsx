import "./PhonemeSlots.scss";
export interface PhonemeSlotsProps {
  value: readonly string[];
  length: number;
  status?: "idle" | "correct" | "incorrect";
  onRemoveLast?: () => void;
  disabled?: boolean;
  /** Target slot; defaults to the next appended token. Use -1 for no target. */
  activeIndex?: number;
}
/** Presentational output. A token, not a Unicode character, occupies each slot. */
export function PhonemeSlots({
  value,
  length,
  status = "idle",
  onRemoveLast,
  disabled = false,
  activeIndex = value.length,
}: PhonemeSlotsProps) {
  return (
    <div
      className="ts-slots"
      data-status={status}
      data-density={length > 6 ? "compact" : "comfortable"}
      role="group"
      aria-label={`Transcription : ${value.map(token => token || "à compléter").join(" ") || "vide"}, ${value.filter(Boolean).length} sur ${length} phonèmes`}
    >
      {Array.from({ length }, (_, index) => (
        value[index] && onRemoveLast ? (
          <button
            className="ts-slot"
            data-filled="true"
            data-next={index === activeIndex}
            key={index}
            type="button"
            disabled={disabled}
            aria-label={`Supprimer le dernier phonème (${value[index]})`}
            onClick={onRemoveLast}
          >
            {value[index]}
          </button>
        ) : (
          <span
            className="ts-slot"
            data-filled={Boolean(value[index])}
            data-next={index === activeIndex}
            key={index}
            aria-hidden="true"
          >
            {value[index] || "·"}
          </span>
        )
      ))}
    </div>
  );
}
