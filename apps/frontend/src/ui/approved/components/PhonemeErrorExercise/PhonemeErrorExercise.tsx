import { useState } from "react";
import "../TranscriptionExercise/TranscriptionExercise.scss";
import "./PhonemeErrorExercise.scss";
import { LivesIndicator } from "../LivesIndicator/LivesIndicator";

export interface PhonemeErrorExerciseProps {
  word: string;
  phonemes: readonly string[];
  /** Index of the incorrect token, or undefined when the transcription is correct. */
  incorrectIndex?: number;
  progress?: number;
  onQuit?: () => void;
  onPlayAudio?: () => void;
  onCorrect?: () => void;
  /** App-owned assessment; local selection is retained. */
  onAnswer?: (answer: number | null) => void;
  autoValidate?: boolean;
  disabled?: boolean;
  onTap?: () => void;
  feedback?: string;
  onContinue?: () => void;
  lives?: number;
}

/** Identify the incorrect phoneme, or confirm that the transcription is correct. */
export function PhonemeErrorExercise({
  word,
  phonemes,
  incorrectIndex,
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
}: PhonemeErrorExerciseProps) {
  const [selected, setSelected] = useState<number | "none" | null>(null);
  const isCorrect = !onAnswer && selected !== null && (incorrectIndex === undefined
    ? selected === "none"
    : selected === incorrectIndex);

  const choose = (choice: number | "none") => {
    if (isCorrect || disabled) return;
    onTap?.();
    setSelected(choice);
    if (onAnswer) { if (autoValidate) onAnswer(choice === "none" ? null : choice); return; }
    if ((incorrectIndex === undefined && choice === "none") || choice === incorrectIndex) onCorrect?.();
  };

  return (
    <section className="te-exercise" aria-label="Identifier le phonème incorrect">
      <header className="te-header">
        {onQuit && <button className="te-quit" type="button" onClick={onQuit} aria-label="Quitter l’exercice">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
        </button>}
        <div className="te-header-content">
          <progress className="te-progress" max={1} value={Math.max(0, Math.min(1, progress))} aria-label="Progression de la séance" />
          {lives !== undefined && <LivesIndicator remaining={lives} />}
        </div>
      </header>
      <div className="te-card">
        <div className="te-prompt">
          <span className="te-word" lang="en">{word}</span>
          {onPlayAudio && <button className="te-audio" type="button" onClick={onPlayAudio} aria-label={`Écouter ${word}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14" /></svg>
          </button>}
        </div>
        <p className="te-instruction">Repère le phonème incorrect, ou choisis « Aucune erreur ».</p>
        <div className="pe-phonemes" role="group" aria-label={`Phonèmes : ${phonemes.join(" ")}`}>
          {phonemes.map((phoneme, index) => (
            <button
              className="pe-phoneme"
              key={`${phoneme}-${index}`}
              type="button"
              disabled={isCorrect || disabled}
              aria-label={`Phonème ${phoneme}, position ${index + 1}`}
              aria-pressed={selected === index}
              data-selected={selected === index}
              data-result={onContinue && selected === index ? "incorrect" : !onAnswer && selected === index ? (isCorrect ? "correct" : "incorrect") : undefined}
              onClick={() => choose(index)}
            >{phoneme}</button>
          ))}
        </div>
        <button className="pe-none" data-result={onContinue && selected === "none" ? "incorrect" : undefined} type="button" disabled={isCorrect || disabled} aria-pressed={selected === "none"} onClick={() => choose("none")}>
          Aucune erreur
        </button>
        <p className={`te-feedback${selected !== null && !isCorrect ? " is-incorrect" : ""}`} role="status">
          {feedback ?? (onAnswer ? "" : isCorrect ? "Bravo, bien repéré !" : selected !== null ? "Pas tout à fait. Essaie encore." : "")}
        </p>
        {(onContinue || (onAnswer && !autoValidate)) && <button className="te-submit" type="button" disabled={!onContinue && (disabled || selected === null)} onClick={() => onContinue ? onContinue() : onAnswer?.(selected === "none" ? null : selected)}>{onContinue ? "Continuer" : "Valider"} →</button>}
      </div>
    </section>
  );
}
