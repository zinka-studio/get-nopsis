# Design System changelog

Newest first. Each scan adds a dated entry (see SKILL.md → Scan rule).

- 2026-12-08: color round. No black or grey buttons; outline + hard shadow always black (Hard · volt grey shadow → Hard · md).
  New paint styles Base/green #3DDC84, Base/violet #8B6CFF, Base/cream #FAF6EE. Screen background cream, paper → white.
  Components: Button Dark → punch, Icon Button Dark → white, Chip Dark/Dark On → green, Tag Ink → violet, Choice Row selected → green,
  Script Line You rail → violet, heard-so-far → punch, Hint ring → violet. Variant names unchanged. D10 modes green / violet / punch.
  Page "Design — v3 (7.12)" is the review copy of the same change.
- 2026-12-08: scan — paint styles added Base/green, Base/violet, Base/cream; Base/paper #FCFDE8 → #FFFFFB.
  Components and props unchanged (71), icons 60, Build 34 frames. The old page "NOPSIS — Design System & Screens"
  and the Build link walk froze Figma, so those parts were carried from the 12-01 scan (scan-ds.js now takes
  --set PAGES=<regex> and --set SKIP_SCREENS=1).

- 2026-12-01: first full scan (snapshot/ds-snapshot.json): 46 paint, 50 text, 7 effect styles, 0 variables,
  71 components (40 on Design System, 31 older ones on "NOPSIS — Design System & Screens"), 60 icons, 34 Build frames, 47 links.
- 2026-12-01: package created. Selected state of Choice Row changed to ink fill + volt mark (was pale volt).
  Phone verification (D01d/D01e) and D07 removed from the flow. Build page wired with prototype links.
