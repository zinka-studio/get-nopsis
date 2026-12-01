# Motion

The spec lives on the **Motion · Animated areas** board (Design System page). Character: mechanical — snap,
stamp, slide. 120–180 ms per beat, ease-out cubic, max 4 px overshoot. Every loop respects Reduce Motion.

### Onboarding loops (inside the demo card)
| Screen | Loop | Keyframes |
|---|---|---|
| D02 Memorize — "the highlighter reads along" | 3.6 s, keys at 0.0 / 0.8 / 1.8 / 2.8 s | 1 partner line types in, voice wave pulses · 2 your line appears, swipe draws left→right under it (500 ms ease-out) · 3 words redact one by one into ink bars · 4 full redaction, marker tick "got it ✓" stamps in with a 3° wobble |
| D03 Rehearse — "the app listens" | 4.0 s, mic pulse 1.2 s ease-in-out | 1 volt mic key drops in (stamp: scale 1.08→1, 140 ms) · 2 "listening…" writes itself in marker (stroke reveal 600 ms), orange dot pulses · 3 heard words fill with the swipe word by word · 4 a word off turns pink with a scribbled underline; partner answers on cue |
| D04 Audition — "the prompter rolls, the tape stamps" | 3.2 s, roll linear 2.4 s | 1 camera frame snaps in with a hard volt corner bracket · 2 lines roll up at text speed · 3 REC sticker stamps on (rotate −6°→−2°, 160 ms), timer ticks · 4 take thumbnail drops into the shelf with a hard shadow |

### Live moments
| Moment | Spec |
|---|---|
| Button press | shadow collapses, button moves 5 px down-right, 90 ms; release springs back 140 ms (+ light haptic) |
| Hint ring | fills over 7 s of silence on your turn; at 100% flashes volt once, icon wiggles 2° |
| Your line arrives | script auto-scrolls so the line sits 24 px above the dock; swipe draws in 500 ms; the line fills in real time as it is heard |
| Sheet open | slides up 220 ms ease-out, 3 px overshoot; scene behind dims to 60% |
| End of scene (D14) | Bagel headline stamps in (scale 1.15→1, 180 ms), burst sticker spins in 90° |
| Marker notes | write-on (stroke reveal or mask wipe) 400–600 ms, after the screen settles |
| Screen transitions | 200 ms dissolve/slide (the prototype uses 200 ms dissolve, ease-out) |
| Reduce Motion | loops show the final keyframe; transitions become 120 ms cross-fades |

### Motion translation (web values → Reanimated)
- ease-out cubic → `Easing.bezier(0.33, 1, 0.68, 1)`; ease-in-out → `Easing.bezier(0.65, 0, 0.35, 1)`; linear → `Easing.linear`.
- A beat → `withTiming(to, { duration, easing })`. Stamp (scale 1.08→1) → `withSequence(withTiming(1.08, {duration: 0}), withTiming(1, {duration: 140, easing}))`.
- "Max 4 px / 3 px overshoot" → `withSpring` with high damping, e.g. `{ damping: 18, stiffness: 260, mass: 0.6 }`, and check the peak in a test; or a timing to the overshoot then back.
- Loops → `withRepeat(withSequence(...), -1)` driven by one shared value per demo card; keyframe offsets via `withDelay`.
- Stroke reveal (marker writing, underline) → `react-native-svg` path with animated `strokeDashoffset`.
- Swipe / highlight fill → width (or `scaleX` with `transformOrigin` left) of a volt rect behind the text.
- Reduce Motion → `useReducedMotion()`; when true, jump to the final frame and use 120 ms opacity cross-fades.
- Animate only `transform` and `opacity` (UI thread). No layout animations inside the script list while it scrolls.
