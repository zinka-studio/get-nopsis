---
name: motion
description: Motion craft bar for NOPSIS. Three modes - (1) name an effect from a vague description, (2) audit the app's animations and plan fixes, (3) review animation code before it ships. Use for any animation question, motion audit or animation review in the NOPSIS app.
---

# Motion - one skill, three modes

Pick the mode, then read that mode's GUIDE.md and follow it exactly.

| The request | Mode | Read |
|---|---|---|
| Describes an effect without knowing its name | Vocabulary | `references/animation-vocabulary/GUIDE.md` |
| Wants the app's motion surveyed, prioritized and planned | Improve | `references/improve-animations/GUIDE.md` (and its other files) |
| Wants animation code reviewed before it ships | Review | `references/review-animations/GUIDE.md` + `STANDARDS.md` |

These guides are written for the web (CSS / Framer Motion). In NOPSIS (React Native + Reanimated) apply
the same values with the native equivalents — see "Motion translation" in the `nopsis-design-system` skill (`references/motion.md`):
cubic-bezier → `Easing.bezier(...)`, CSS transition → `withTiming`, spring → `withSpring`,
`prefers-reduced-motion` → `useReducedMotion()`, `transform`/`opacity` only → animate only transform + opacity styles.
