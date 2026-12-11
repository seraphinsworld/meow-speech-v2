import { PawIcon } from '../icons/PawIcon'
import { V11_ROWS } from './phonemes'
import './PhoneticKeyboard.scss'

export interface PhoneticKeyboardProps {
  onPhoneme: (phoneme: string) => void
  onBackspace: () => void
  /** Omit to enable all; [] disables all phonemes. Disabled keys stay visible. */
  enabledPhonemes?: readonly string[]
  /** Overrides enabledPhonemes: useful for temporary exclusions. */
  disabledPhonemes?: readonly string[]
  disabled?: boolean
  backspaceDisabled?: boolean
  /** Supply a different inventory without changing the component. */
  rows?: readonly (readonly string[])[]
  className?: string
  ariaLabel?: string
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
  className = '',
  ariaLabel = 'Clavier phonétique',
}: PhoneticKeyboardProps) {
  return (
    <section className={`pk-keyboard ${className}`.trim()} aria-label={ariaLabel}>
      <span className="pk-seal" aria-hidden="true">
        <PawIcon />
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
                    (enabledPhonemes !== undefined && !enabledPhonemes.includes(phoneme)) ||
                    disabledPhonemes.includes(phoneme)
                  }
                  aria-label={`Insérer ${phoneme}`}
                  onClick={() => onPhoneme(phoneme)}
                >
                  {disabled ||
                  (enabledPhonemes !== undefined && !enabledPhonemes.includes(phoneme)) ||
                  disabledPhonemes.includes(phoneme)
                    ? '.'
                    : phoneme}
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
  )
}
