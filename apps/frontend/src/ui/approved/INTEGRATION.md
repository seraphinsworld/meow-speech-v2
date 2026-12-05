# Approved UI integration

Source: workspace `app-components/src` (approved compact V2). Only reusable source
is vendored here; no catalogue, fixtures, demo navigation or simulated persistence.

Application adapters live in `ui/screens` and `ui/components/questions/question_view.tsx`.
The original library remains untouched.

- Home nodes represent units and open the existing per-unit level routes.
- There is no mastery field in the backend. Material I is used throughout; home
  rings show floor(completed / total * 5), and completed individual levels show 5.
  This is presentation only, not a curriculum/progression migration.
- MissingPhonemeExercise and PhonemeErrorExercise have additive app-assessment
  props: onAnswer, autoValidate, disabled, onTap. They keep local selection state;
  without onAnswer, their original retry behavior remains. Always key by question ID.
- SettingsScreen adds saving to prevent edits/submissions during persistence.
- MissingPhonemeExercise accepts keyboardRows. The adapter appends curriculum
  tokens absent from V11 (including ʌ, ɝ, ɚ), preserving the original rows.
- Settings volumes convert between UI 0–100 and API 0–1. Save success is shown
  only after the server acknowledges it. Vocabulary and logout remain in settings.
- Real audio, first-answer scoring, correction/continue, session IDs, completion
  and unlock logic remain owned by the application.

Do not import legacy settings.css: its selectors collide with the approved settings.
The approved full-screen views own their safe-area insets, not the body.
