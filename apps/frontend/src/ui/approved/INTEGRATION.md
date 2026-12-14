# Approved UI integration

Source: workspace `app-components/src` (approved compact V2). Only reusable source
is vendored here; no catalogue, fixtures, demo navigation or simulated persistence.

Application adapters live in `ui/screens` and `ui/components/questions/question_view.tsx`.
The original library remains untouched.

- The map has 15 learning levels (the backend's historical units). Clicking a node
  opens `/levels/:unitId/session` directly. Old two-level URLs redirect here.
- The suggested node is always the highest unlocked level, even when fully mastered.
  LevelMap centers it on mount (including return from a session) and on progression changes.
- Each completed session adds one progression step, capped at 15. Three sessions
  unlock the next learning level. Five steps per mastery: I 0–5, II 6–10, III 11–15.
  At 15, new review sessions remain playable; the ring stays III, 5/5.
- `levels_completed` remains a compatibility field. Reads use the capped maximum
  of this legacy value and `completed_rounds`, preserving historical replays and
  older progress without a destructive data migration. `completed_rounds` keeps
  counting after the visible cap. The existing active-session transaction prevents
  a second submission from awarding the same session twice.
- The API's legacy session-step parameter stays internal. It is frozen per run so
  refreshing progress after a save cannot replace the summary with a new session.
- MissingPhonemeExercise and PhonemeErrorExercise have additive app-assessment
  props: onAnswer, autoValidate, disabled, onTap. They keep local selection state;
  without onAnswer, their original retry behavior remains. Always key by question ID.
- SettingsScreen displays automatic save status and offers a retry after failure.
- MissingPhonemeExercise accepts keyboardRows. The adapter appends curriculum
  tokens absent from V11 (including ʌ, ɝ, ɚ), preserving the original rows.
- Settings volumes convert between UI 0–100 and API 0–1. Save success is shown
  only after the server acknowledges it. Vocabulary and logout remain in settings.
- Real audio, first-answer scoring, correction/continue, session IDs, completion
  and unlock logic remain owned by the application.

Do not import legacy settings.css: its selectors collide with the approved settings.
The approved full-screen views own their safe-area insets, not the body.

Disabled styling belongs to each approved component. Never apply a screen-wide
`button:disabled { opacity: 1 }` override: it cancels the keyboard's 0.25 opacity.
Legacy disabled-button styling explicitly excludes approved screen descendants.

Wrong-answer correction stays inside each exercise: `feedback` appears below the
answer, and `onContinue` changes the existing submit control to Continue (also in
automatic mode). Inputs remain disabled, but Continue remains enabled. Transcription
and missing-phoneme exercises reuse PhonemeSlots' incorrect state; error detection
marks the selected answer incorrect. Do not reintroduce a fixed correction overlay.

Companion pages (session summary, vocabulary, authentication, and loading/error
states) share `ui/components/page_shell.tsx` and its scoped night/gold palette.
The shell owns safe-area insets and scrolls naturally on short screens. Keep
summary and review styles beside LevelSummary, rather than in exercise CSS.
Summary navigation waits for save success; interrupted sessions may restart but
must not claim saved progress or offer a next-level action.
