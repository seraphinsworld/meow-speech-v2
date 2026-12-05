import { useState } from "react";
import { PhoneticKeyboard } from "../PhoneticKeyboard/PhoneticKeyboard";
import "../TranscriptionExercise/TranscriptionExercise.scss";
import { PhonemeSlots } from "../PhonemeSlots/PhonemeSlots";
import { LivesIndicator } from "../LivesIndicator/LivesIndicator";

export interface MissingPhonemeExerciseProps {
  word: string;
  phonemes: readonly string[];
  missingIndex: number;
  answer: string;
  choices: readonly string[];
  keyboardRows?: readonly (readonly string[])[];
  progress?: number;
  onQuit?: () => void;
  onPlayAudio?: () => void;
  onCorrect?: () => void;
  /** App-owned assessment; local selection is retained. */
  onAnswer?: (answer: string) => void;
  autoValidate?: boolean;
  disabled?: boolean;
  onTap?: () => void;
  feedback?: string;
  onContinue?: () => void;
  lives?: number;
}

/** Choose the missing token using the V11 keyboard. */
export function MissingPhonemeExercise({
  word,
  phonemes,
  missingIndex,
  answer,
  choices,
  keyboardRows,
  progress = 0,
  onQuit,
  onPlayAudio,
  onCorrect,
  onAnswer,
  autoValidate = true,
  disabled = false,
  onTap,
  feedback,
  onContinue,
  lives,
}: MissingPhonemeExerciseProps) {
  const [selected, setSelected] = useState("");
  const correct = !onAnswer && selected === answer;

  return (
    <section className="te-exercise" aria-label="Choisir le phonème manquant">
      <header className="te-header">
        {onQuit && (
          <button className="te-quit" type="button" onClick={onQuit} aria-label="Quitter l’exercice">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
          </button>
        )}
        <div className="te-header-content">
          <progress className="te-progress" max={1} value={Math.max(0, Math.min(1, progress))} aria-label="Progression de la séance" />
          {lives !== undefined && <LivesIndicator remaining={lives} />}
        </div>
      </header>
      <div className="te-card">
        <div className="te-prompt">
          <span className="te-word" lang="en">{word}</span>
          {onPlayAudio && (
            <button className="te-audio" type="button" onClick={onPlayAudio} aria-label={`Écouter ${word}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14" /></svg>
            </button>
          )}
        </div>
        <p className="te-instruction">Choisis le phonème manquant.</p>
        <PhonemeSlots
          value={phonemes.map((phoneme, index) => index === missingIndex ? selected : phoneme)}
          length={phonemes.length}
          activeIndex={correct || onContinue ? -1 : missingIndex}
          status={onContinue ? "incorrect" : correct ? "correct" : !onAnswer && selected ? "incorrect" : "idle"}
        />
        <p className={`te-feedback${selected && !correct ? " is-incorrect" : ""}`} role="status">
          {feedback ?? (onAnswer ? "" : correct ? "Bravo, c’est le bon phonème !" : selected ? "Pas tout à fait. Essaie encore." : "")}
        </p>
      </div>
      <div className="te-input-area">
        {!onContinue && <PhoneticKeyboard
          rows={keyboardRows}
          disabled={disabled}
          enabledPhonemes={correct ? [] : choices}
          onPhoneme={(phoneme) => {
            if (correct || disabled) return;
            onTap?.();
            setSelected(phoneme);
            if (onAnswer) { if (autoValidate) onAnswer(phoneme); }
            else if (phoneme === answer) onCorrect?.();
          }}
          onBackspace={() => setSelected("")}
          backspaceDisabled={!selected || correct || disabled}
        />}
        {(onContinue || (onAnswer && !autoValidate)) && <button className="te-submit" type="button" disabled={!onContinue && (disabled || !selected)} onClick={() => onContinue ? onContinue() : onAnswer?.(selected)}>{onContinue ? "Continuer" : "Valider"} →</button>}
      </div>
    </section>
  );
}
