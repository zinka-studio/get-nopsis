# Screens and flow

30 screens, 9 rows. Name format on Build: `D<number> · <name>`. Each screen frame is 390 × 844 (some are taller
because they scroll; D15c is landscape 844 × 390). The *Goes to* column is wired on Build as prototype
reactions on the actual buttons; the grey `→ …` caption under each frame repeats it.

| Row | Screen | What it is | Goes to |
|---|---|---|---|
| 1 Account | **D01 · Log in** | poster sign-in: Google, Apple, or email | Google/Apple → D02 · "Or use email" → D01b |
| | D01b · Sign up · Email | email + password (step 1 of 2) | → D01c |
| | D01c · Verify email | 6-digit code | → D02 |
| | D02 · Onboarding · Memorize | feature loop 1 of 3 (animated demo card) | Next → D03 · skip → D05 |
| | D03 · Onboarding · Rehearse | feature loop 2 of 3 | Next → D04 · skip → D05 |
| | D04 · Onboarding · Audition | feature loop 3 of 3 | Start → D05 · skip → D05 |
| | D05 · One last thing | accept terms | → D06 |
| 2 Library | **D06 · Welcome** | empty library, "Add a script" (opens the OS file picker: PDF, photo, Word, paste) | → D08 |
| | D06b · Welcome · First-run tip | coach-mark overlay on first launch | → D08 |
| 3 Import | D08 · Reading the script | parsing loader "Places, everyone." | auto → D09a · Cancel → D06 |
| 4 Setup | **D09a · Your part · Character** | pick your character (step 1 of 3) | Continue → D09c |
| | D09a2 · Your part · Duplicate found | same screen when two names look like one character (warning state) | Merge → D09b · Continue → D09c |
| | D09b · Your part · Merge | choose which name to keep | Merge → D09a |
| | D09c · Your part · Voices | voice per character (step 2 of 3) | Change voice → D09d · Continue → D10 |
| | D09d · Change voice | bottom sheet: voices filtered by gender, ▷ preview | Use this voice → D09c |
| | **D10 · Scene & action** | pick a scene, then a mode | Memorize → D11 · Rehearse → D12 · Audition → D15 |
| 5 Memorize | D11 · Memorize | script player, your lines highlighted | edit a line → D11b |
| | D11b · Edit line | edit text, emotion tags, pause | → D11 |
| 6 Settings | D12 · Your rehearsal | sheet: Full/Partial/Hidden lines, partner speed, hint timing, toggles | Start rehearsing → D13 |
| 7 Rehearse | **D13 · Rehearse** | the app reads the partner, listens to you; your line fills as you say it | 7 s silence → D13b · end → D14 |
| | D13b · Rehearse · Hint ready | hint ring full, tap for the next word | → D14 |
| | D13c · Rehearse · Paused | pause menu | — |
| | D14 · End of scene | "Bravo, what's next?" sheet | Take an audition → D15 · Another run → D13 · Back to the scene → D10 |
| 8 Audition | **D15 · Audition** | camera + prompter (the only dark view) | record → D16 · settings → D15b · rotate → D15c |
| | D15b · Prompter settings | layout, speed, text size | → D15 |
| | D15c · Audition · Landscape | side-by-side camera + prompter | — |
| 9 Take | **D16 · Your take** | preview, take carousel, name, export | Edit → D16b · Retake → D15 |
| | D16b · Edit · Trim | trim handles | → D16 |
| | D16c · Edit · Background | background choice | → D16 |
| | D16d · Edit · Partner volume | partner voice volume | → D16 |

Small frames next to D12, D13, D15b, D16c (`… · options`, `… · states`) show the other states of one control —
build them as states of the same component, not as screens.

**Navigation shape (React Navigation):**
- `AuthStack`: D01 → D01b → D01c → `Onboarding` (D02–D04, horizontal pager) → D05
- `AppStack`: Library (D06) → Import (D08) → `SetupStack` (D09a/D09a2/D09b/D09c) → Scene (D10)
  → Memorize (D11) · Rehearse (D13) · Audition (D15) → Take (D16)
- Modal / bottom-sheet presentation: D06b (overlay), D09d, D11b, D12, D13c, D14, D15b, D16b–d.
