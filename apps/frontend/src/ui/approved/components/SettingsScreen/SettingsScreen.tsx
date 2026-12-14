import type { CSSProperties } from "react";
import type { PronunciationVoice } from "../../../../domain/models/user_settings";
import "./SettingsScreen.scss";

export interface SettingsValues {
  pronunciationVoice: PronunciationVoice;
  automaticValidation: boolean;
  automaticPronunciation: boolean;
  soundEffects: boolean;
  /** Volume in the range 0–100. */
  effectsVolume: number;
  /** Volume in the range 0–100. */
  pronunciationVolume: number;
}
export interface SettingsScreenProps {
  value: SettingsValues;
  onChange: (value: SettingsValues) => void;
  onSave: () => void;
  onPreviewVoice: () => void;
  backHref: string;
  /** Parent-controlled success feedback; do not set until persistence succeeds. */
  saved?: boolean;
  saving?: boolean;
}

/** Controlled settings form. Storage and navigation belong to the application. */
export function SettingsScreen({ value: settings, onChange, onSave, onPreviewVoice, backHref, saved = false, saving = false }: SettingsScreenProps) {
  function update<K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) {
    onChange({ ...settings, [key]: value });
  }
  return (
    <main className="settings-screen">
      <a className="settings-back" href={backHref} aria-label="Retour au parcours">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7" /></svg>
        <span>Retour</span>
      </a>

      <div className="settings-content">
        <header className="settings-heading">
          <p className="settings-eyebrow"><span /> Expérience personnalisée</p>
          <h1>Paramètres</h1>
          <p>Personnalise le déroulement des questions et les sons.</p>
        </header>

        <form className="settings-form" onSubmit={(event) => { event.preventDefault(); onSave(); }}>
          <section inert={saving} className="settings-panel" aria-labelledby="settings-answer-title">
            <header className="settings-panel-heading">
              <span className="settings-index">01</span>
              <div>
                <h2 id="settings-answer-title">Pendant l’exercice</h2>
                <p>Choisis comment avancer dans tes questions.</p>
              </div>
            </header>

            <div className="settings-option">
              <div className="settings-option-icon" aria-hidden="true">↗</div>
              <div className="settings-option-copy">
                <h3>Validation automatique</h3>
                <p>Vérifier ta réponse dès que tu as terminé.</p>
              </div>
              <label className="settings-switch">
                <input
                  type="checkbox"
                  role="switch"
                  aria-label="Valider les réponses automatiquement"
                  checked={settings.automaticValidation}
                  onChange={(event) => update("automaticValidation", event.currentTarget.checked)}
                />
                <span aria-hidden="true" />
              </label>
            </div>
          </section>

          <section inert={saving} className="settings-panel" aria-labelledby="settings-sound-title">
            <header className="settings-panel-heading">
              <span className="settings-index">02</span>
              <div>
                <h2 id="settings-sound-title">Sons & prononciation</h2>
                <p>Règle les écoutes et leurs niveaux séparément.</p>
              </div>
            </header>

            <div className="settings-option">
              <div className="settings-option-icon" aria-hidden="true">♫</div>
              <div className="settings-option-copy">
                <h3>Lecture automatique</h3>
                <p>Écouter le mot en arrivant sur une question.</p>
              </div>
              <label className="settings-switch">
                <input
                  type="checkbox"
                  role="switch"
                  aria-label="Prononcer automatiquement les mots"
                  checked={settings.automaticPronunciation}
                  onChange={(event) => update("automaticPronunciation", event.currentTarget.checked)}
                />
                <span aria-hidden="true" />
              </label>
            </div>

            <div className="settings-voice">
              <label>
                Accent et voix
                <select
                  value={settings.pronunciationVoice}
                  onChange={(event) => update("pronunciationVoice", event.currentTarget.value === "en-GB" ? "en-GB" : "en-US")}
                >
                  <option value="en-US">Américain · Samantha</option>
                  <option value="en-GB">Britannique · Daniel</option>
                </select>
              </label>
              <button type="button" onClick={onPreviewVoice}>Écouter un exemple</button>
              <p>La voix change, mais les transcriptions attendues restent celles du parcours.</p>
            </div>

            <label className="settings-volume">
              <span className="settings-volume-label">
                <span>Volume de la voix</span>
                <output>{settings.pronunciationVolume}<small>%</small></output>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.pronunciationVolume}
                aria-label="Volume de la prononciation"
                style={{ "--settings-range-value": `${settings.pronunciationVolume}%` } as CSSProperties & { "--settings-range-value": string }}
                onChange={(event) => update("pronunciationVolume", Number(event.currentTarget.value))}
              />
            </label>

            <div className="settings-option settings-effects-option">
              <div className="settings-option-icon" aria-hidden="true">✧</div>
              <div className="settings-option-copy">
                <h3>Retours sonores</h3>
                <p>Des sons légers pour accompagner les interactions.</p>
              </div>
              <label className="settings-switch">
                <input
                  type="checkbox"
                  role="switch"
                  aria-label="Activer les effets sonores"
                  checked={settings.soundEffects}
                  onChange={(event) => update("soundEffects", event.currentTarget.checked)}
                />
                <span aria-hidden="true" />
              </label>
            </div>

            <label className={`settings-volume${settings.soundEffects ? "" : " is-muted"}`}>
              <span className="settings-volume-label">
                <span>Volume des effets</span>
                <output>{settings.effectsVolume}<small>%</small></output>
              </span>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.effectsVolume}
                disabled={!settings.soundEffects}
                aria-label="Volume des effets sonores"
                style={{ "--settings-range-value": `${settings.effectsVolume}%` } as CSSProperties & { "--settings-range-value": string }}
                onChange={(event) => update("effectsVolume", Number(event.currentTarget.value))}
              />
            </label>
          </section>

          <footer className="settings-footer">
            <p className="settings-save-status" role="status" aria-live="polite">
              {saved ? "C’est noté — tes préférences sont à jour." : " "}
            </p>
            <button type="submit" disabled={saving} className="settings-save">
              <span>{saved ? "Enregistré" : "Enregistrer"}</span>
              <span aria-hidden="true">↗</span>
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}
