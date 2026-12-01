---
name: nopsis-figma-to-react
description: Measured Figma → React Native (Expo) conversion for NOPSIS through the local NOPSIS Bridge - extract exact geometry, build theme → components → screens → navigation → motion, and verify each screen against a PNG of the same Figma node. Also covers React web if a web build is needed. Use for "build screen D13", "build the Button component", "wire the navigation", "update D06 to the new Figma", "check D10 against Figma".
---

# NOPSIS · Figma → React (via the Bridge)

Target: **React Native with Expo** (SDK 52+), React Navigation (native stack), Reanimated 3, react-native-svg,
expo-font, expo-haptics. Design frame: **390 × 844** (D15c landscape 844 × 390). A section at the end covers React web.

Read the `nopsis-design-system` skill first (tokens, components, screens, brand). This skill is *how* to convert.

## 0. Preconditions (stop if any fails)
- `node figma-bridge/run.js --status` → `connected: true`, `fileName: "NOPSIS"`. Bridge down = **no build**.
  No source means no verification, and an unverified result is not a valid result. Never build from a
  screenshot, a memory, or "it looks like".
- Design System scan not overdue (see `nopsis-design-system` → Scan rule).
- Fonts installed and loaded with `expo-font`: `BagelFatOne-Regular`, `Supreme-Regular/-Italic/-Bold/-Extrabold`, `Caveat-Bold`.

## 1. Extract — the full contract, never x/y/w/h alone
```
node figma-bridge/run.js figma-bridge/scripts/_find.js figma-bridge/scripts/screen.js --set TARGET="D13 · Rehearse" --set PAGE="Build" > design/D13.json
node figma-bridge/run.js figma-bridge/scripts/_find.js figma-bridge/scripts/export.js --set TARGET="D13 · Rehearse" --set PAGE="Build" --set SCALE=1 --out=design/ref
```
Components: same, with `--set PAGE="Design System"` and the component (set) name. One job at a time; one screen per job.

Every node gives you, and you must use: `rotation` + `renderBounds` (a rotated node's box is **not** w × h —
position it by its unrotated size and rotate around its center), `strokeWeight` + `strokeAlign` (INSIDE: inside
the box; CENTER/OUTSIDE: grows the visual size), `clipsContent`, auto-layout (`layoutMode`, `padding`,
`itemSpacing`, `primaryAlign`, `counterAlign`, `sizing`, `grow`, `absolute`), `constraints`, `effects` / `effectStyle`,
`radius`, `opacity`, text `runs` (font, size, lh, ls, case, color per range), `textStyle`, `align`, `autoResize`,
instance `component` / `variant` / `props`, and `reactions` (`destName`).

Missing fields = partial extraction = do not build. Re-run `screen.js`.

## 2. Value provenance
Every value you write is one of: **measured** (read from the node), **derived** (computed from measured values,
formula noted), or **INFERRED** (guessed). Unlabelled counts as INFERRED. INFERRED blocks the work until the node
value is obtained or the user approves it. "It looks right in the simulator" never clears the label.
Report the counts per screen.

## 3. Conversion rules (React Native)
1. **Units:** Figma px at the 390 frame = RN dp, 1:1. Don't scale with screen width unless a token says so; on
   wider phones the layout reflows with flexbox, it doesn't zoom.
2. **Auto-layout → flexbox:** VERTICAL → `flexDirection: 'column'`, HORIZONTAL → `'row'`; `itemSpacing` → `gap`;
   padding `[t, r, b, l]` → `paddingTop…`; `primaryAlign` → `justifyContent` (MIN/CENTER/MAX/SPACE_BETWEEN);
   `counterAlign` → `alignItems`; sizing FILL → `flex: 1` (main axis) / `alignSelf: 'stretch'` (cross); HUG → no size;
   FIXED → width/height. `wrap: 'WRAP'` → `flexWrap` + `rowGap` = `counterSpacing`.
3. **No auto-layout / ABSOLUTE children:** `position: 'absolute'` with the node's x/y relative to its parent.
4. **Every sized node gets both width and height** when Figma's sizing is FIXED on both axes. Never `height: 'auto'`
   plus a hand-picked aspect ratio.
5. **Text:** style from `tokens.md` by its Figma style name, then apply node/run overrides. lineHeight in px as is;
   % → `size × pct/100`; letterSpacing % → `size × pct/100` px. Fixed-width text boxes keep their width so line
   breaks match. Mixed runs → nested `<Text>`. Upper-case styles → `textTransform: 'uppercase'`, keep the source copy.
6. **Clipping:** `overflow: 'hidden'` **only** where `clipsContent: true` or a mask. Default no clipping. Rotated
   stickers, tickets, shadows stick out on purpose.
7. **Hard shadows:** no blur → render an offset ink `View` behind (a `HardShadow` primitive), not `elevation`.
   Pressed state: shadow collapses, content moves by the offset (see `motion.md`).
8. **Borders:** INSIDE stroke → `borderWidth` on the box (RN draws inside). CENTER/OUTSIDE → grow the box by the
   outside part. Per-side weights (`{t,r,b,l}`) → `borderTopWidth…`.
9. **Assets:** export the layer itself, never a crop of a frame. Vectors, icons, marker drawings, logos →
   `export.js --set FORMAT=SVG` → `react-native-svg` (colorable icons: `currentColor`). Photos → PNG at
   `SCALE=2` and `SCALE=3` as `@2x/@3x`. A layer with transparency must export with alpha.
10. **Instances:** an instance in the screen JSON = your component with those `props`. Never rebuild a component's
    insides in a screen. A difference from the component = a prop or a documented override.
11. **Safe areas:** Status Bar and Home Indicator instances are device chrome → `SafeAreaView` / insets.
12. **Content parity:** exact copy, item count and order from Figma. Placeholder data in Figma (names, takes) goes
    into fixtures, not hard-coded in components.

## 4. Build order
1. `src/theme` (from `tokens.md`) + `HardShadow` + font loading.
2. `src/components` — one file per Design System component, all variants as props, plus a `DesignSystemScreen`
   listing every variant. Verify each component against its own export before using it.
3. `src/screens` — row by row (see `screens.md`), composed only from components.
4. `src/navigation` — the *Goes to* table in `screens.md`, cross-checked with `reactions` in the JSON.
5. Motion — `motion.md` with the `motion` skill; headline reveals with `kinetic-typography`.

Before every change write the scope (screen, element, state). Approved screens and behaviors are locked: don't
restyle a neighbor to fix a local issue.

## 5. Reconciliation when updating existing code
For each changed element record: Figma contract (node id + values) · current code · deltas · classification
(`identical` / `variant` / `new component`) · owning file. Fix only the owning source of each delta. A delta
without a named cause is unresolved — "looks similar" is not a cause.

## 6. Verify — a screen is not done until this passes
1. Run on the iOS simulator at 390 × 844 (iPhone 14/15/16 class) — or Expo web at exactly 390 × 844 for a quick
   pass — and capture the screen.
2. Compare with `design/ref/<screen>.png` (1× export of the same node): side-by-side and overlay. Positions,
   sizes, line breaks and colors within 2 dp; text wraps on the same words. The image tells you **where** it is
   wrong, never **what value** to write — the value comes from the JSON.
3. Check: one volt CTA, its marker note, every *Goes to* link, Reduce Motion shows final frames.
4. Report per screen: measured / derived / INFERRED counts, what matches, what differs and why (e.g. platform font
   rendering), both images. A skipped check is reported as skipped, never as passed.

## React web (only if asked)
Same extraction and verification. Unit law: values derived from the frame width are `vw`
(width ÷ 390 × 100) inside a frame lock (`max-width` + `container-type: inline-size`, `cqw`), never `%`;
line-height as unitless ratio, letter-spacing in `em`; verify at a viewport of exactly 390 px
(`document.documentElement.clientWidth === 390`).
