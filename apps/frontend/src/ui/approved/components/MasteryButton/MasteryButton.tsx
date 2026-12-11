import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { ProgressRing } from "./ProgressRing";
import "./MasteryButton.scss";

export type MasteryTier = 1 | 2 | 3;
export type ProgressSteps = 0 | 1 | 2 | 3 | 4 | 5;

export interface MasteryButtonProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children" | "aria-current" | "dangerouslySetInnerHTML"
> {
  /** Visible level number, independent of mastery. */
  level: number;
  /** 1 = coral; 2 = garnet; 3 = golden ultimate. No Discovery state. */
  mastery: MasteryTier;
  /** Completed segments in the current cycle. The parent owns progression rules. */
  steps: ProgressSteps;
  /** Phonemes taught by this level; shown only when the level is unlocked. */
  phonemes?: readonly string[];
  /** Shows the moving champagne reflection; ignored when disabled. */
  current?: boolean;
}

/** A controlled, native button. No navigation, storage or progression side effects. */
export const MasteryButton = forwardRef<HTMLButtonElement, MasteryButtonProps>(
  function MasteryButton(
    {
      level,
      mastery,
      steps,
      phonemes = [],
      current = false,
      disabled = false,
      className = "",
      type = "button",
      "aria-label": accessibleLabel,
      ...buttonProps
    },
    ref,
  ) {
    const isCurrent = current && !disabled;
    const phonemeLabel = phonemes.join(", ")
    const label = disabled
      ? `Niveau ${level}, verrouillé`
      : `Niveau ${level}${phonemeLabel ? `, phonèmes ${phonemeLabel}` : ""}, maîtrise ${mastery} sur 3, ${steps} étapes sur 5${isCurrent ? ", niveau actuel" : ""}`;

    return (
      <button
        {...buttonProps}
        ref={ref}
        type={type}
        className={`mc-button ${className}`.trim()}
        data-tier={mastery}
        disabled={disabled}
        aria-current={isCurrent ? "step" : undefined}
        aria-label={accessibleLabel ?? label}
      >
        <span className="mc-face" aria-hidden="true">
          <span className="mc-number">{level}</span>
          {disabled ? (
            <svg className="mc-lock" viewBox="0 0 24 24" focusable="false">
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
          ) : (
            <span className="mc-count mc-phonemes">
              {phonemeLabel || `${steps} / 5`}
            </span>
          )}
        </span>
        <ProgressRing steps={disabled ? 0 : steps} />
        {isCurrent && (
          <svg
            className="mc-reflection"
            viewBox="0 0 160 160"
            aria-hidden="true"
            focusable="false"
          >
            <path className="mc-charge" d="M80 9A71 71 0 1 1 79.9 9" />
          </svg>
        )}
      </button>
    );
  },
);
