import { V11_ROWS } from "./phonemes";
import "./PhoneticKeyboard.scss";

export interface PhoneticKeyboardProps {
  onPhoneme: (phoneme: string) => void;
  onBackspace: () => void;
  /** Omit to enable all; [] disables all phonemes. Disabled keys stay visible. */
  enabledPhonemes?: readonly string[];
  /** Overrides enabledPhonemes: useful for temporary exclusions. */
  disabledPhonemes?: readonly string[];
  disabled?: boolean;
  backspaceDisabled?: boolean;
  /** Supply a different inventory without changing the component. */
  rows?: readonly (readonly string[])[];
  className?: string;
  ariaLabel?: string;
}

/** Controlled keyboard: emits complete tokens, never edits the DOM or steals focus. */
export function PhoneticKeyboard({
  onPhoneme,
  onBackspace,
  enabledPhonemes,
  disabledPhonemes = [],
  disabled = false,
  backspaceDisabled = false,
  rows = V11_ROWS,
  className = "",
  ariaLabel = "Clavier phonétique",
}: PhoneticKeyboardProps) {
  return (
    <section
      className={`pk-keyboard ${className}`.trim()}
      aria-label={ariaLabel}
    >
      <span className="pk-seal" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <ellipse cx="5" cy="9" rx="2.3" ry="3" transform="rotate(-25 5 9)" />
          <ellipse
            cx="9.5"
            cy="5.5"
            rx="2.2"
            ry="3"
            transform="rotate(-10 9.5 5.5)"
          />
          <ellipse
            cx="15"
            cy="5.5"
            rx="2.2"
            ry="3"
            transform="rotate(10 15 5.5)"
          />
          <ellipse
            cx="19.5"
            cy="9"
            rx="2.3"
            ry="3"
            transform="rotate(25 19.5 9)"
          />
          <path d="M12 11c-2.2 0-3.1 2-4.9 3.8C5.5 16.4 5.7 19 7.5 20c1.5.8 3-.2 4.5-.2s3 1 4.5.2c1.8-1 2-3.6.4-5.2C15.1 13 14.2 11 12 11Z" />
        </svg>
      </span>
      <div className="pk-inner">
        <div className="pk-rows">
          {rows.map((row, rowIndex) => (
            <div className="pk-row" key={rowIndex}>
              {row.map((phoneme) => (
                <button
                  key={phoneme}
                  type="button"
                  className="pk-key"
                  disabled={
                    disabled ||
                    (enabledPhonemes !== undefined &&
                      !enabledPhonemes.includes(phoneme)) ||
                    disabledPhonemes.includes(phoneme)
                  }
                  aria-label={`Insérer ${phoneme}`}
                  onClick={() => onPhoneme(phoneme)}
                >
                    {
                        disabled ||
                    (enabledPhonemes !== undefined &&
                        !enabledPhonemes.includes(phoneme)) ||
                    disabledPhonemes.includes(phoneme) ? '.' : phoneme}
                </button>
              ))}
              {rowIndex === rows.length - 1 && (
                <button
                  type="button"
                  className="pk-key pk-delete"
                  disabled={disabled || backspaceDisabled}
                  aria-label="Effacer le dernier phonème"
                  onClick={onBackspace}
                >
                  ⌫
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
