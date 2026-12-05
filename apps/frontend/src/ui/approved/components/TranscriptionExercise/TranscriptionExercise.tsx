import {
  PhoneticKeyboard,
  type PhoneticKeyboardProps,
} from "../PhoneticKeyboard/PhoneticKeyboard";
import {
  PhonemeSlots,
  type PhonemeSlotsProps,
} from "../PhonemeSlots/PhonemeSlots";
import "./TranscriptionExercise.scss";
import { LivesIndicator } from "../LivesIndicator/LivesIndicator";

export interface TranscriptionExerciseProps {
  word: string;
  value: readonly string[];
  slotCount: number;
  onChange: (tokens: string[]) => void;
  onSubmit: () => void;
  /** Hide when the consuming app validates answers automatically. */
  showSubmit?: boolean;
  onContinue?: () => void;
  onPlayAudio?: () => void;
  title?: string;
  instruction?: string;
  /** Session progress from 0 to 1, provided by the parent. */
  progress?: number;
  onQuit?: () => void;
  feedback?: string;
  status?: PhonemeSlotsProps["status"];
  disabled?: boolean;
  enabledPhonemes?: PhoneticKeyboardProps["enabledPhonemes"];
  disabledPhonemes?: PhoneticKeyboardProps["disabledPhonemes"];
  keyboardRows?: PhoneticKeyboardProps["rows"];
  lives?: number;
}
/** Composition only. The parent provides word, audio, answer checking and lesson state. */
export function TranscriptionExercise({
  word,
  value,
  slotCount,
  onChange,
  onSubmit,
  showSubmit = true,
  onContinue,
  onPlayAudio,
  title = "Transcription phonétique",
  instruction = "Écris toute la transcription phonétique.",
  progress = 0,
  onQuit,
  feedback,
  status = "idle",
  disabled = false,
  enabledPhonemes,
  disabledPhonemes,
  keyboardRows,
  lives,
}: TranscriptionExerciseProps) {
  const complete = value.length === slotCount;
  return (
    <section className="te-exercise" aria-label={title}>
      <header className="te-header">
        {onQuit && (
          <button
            className="te-quit"
            type="button"
            onClick={onQuit}
            aria-label="Quitter l’exercice"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 12H4m7-7-7 7 7 7" />
            </svg>
          </button>
        )}
        <div className="te-header-content">
          <progress className="te-progress" max={1} value={Math.max(0, Math.min(1, progress))} aria-label="Progression de la séance" />
          {lives !== undefined && <LivesIndicator remaining={lives} />}
        </div>
      </header>
      <div className="te-card">
        <div className="te-prompt">
          <span className="te-word" lang="en">
            {word}
          </span>
          {onPlayAudio && (
            <button
              className="te-audio"
              type="button"
              onClick={onPlayAudio}
              disabled={disabled}
              aria-label={`Écouter ${word}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9h4l5-4v14l-5-4H4z" />
                <path d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14" />
              </svg>
            </button>
          )}
        </div>
        <p className="te-instruction">{instruction}</p>
        <PhonemeSlots
          value={value}
          length={slotCount}
          status={status}
          disabled={disabled}
          onRemoveLast={() => {
            if (!disabled) onChange(value.slice(0, -1));
          }}
        />
        <p className={`te-feedback${status === "incorrect" ? " is-incorrect" : ""}`} role="status">
          {feedback}
        </p>
      </div>
      <div className="te-input-area">
        {!onContinue && <PhoneticKeyboard
          rows={keyboardRows}
          enabledPhonemes={complete ? [] : enabledPhonemes}
          disabledPhonemes={disabledPhonemes}
          disabled={disabled}

          onPhoneme={(phoneme) => {
            if (!disabled && value.length < slotCount)
              onChange([...value, phoneme]);
          }}
          onBackspace={() => {
            if (!disabled) onChange(value.slice(0, -1));
          }}
        />}
        {(showSubmit || onContinue) && <button
          className="te-submit"
          type="button"
          disabled={!onContinue && (disabled || !complete || slotCount < 1)}
          onClick={onContinue ?? onSubmit}
        >
          {onContinue ? "Continuer" : "Valider"} <span aria-hidden="true">→</span>
        </button>}
      </div>
    </section>
  );
}
