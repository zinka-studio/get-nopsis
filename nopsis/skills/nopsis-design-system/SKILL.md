---
name: nopsis-design-system
description: The NOPSIS Design System as it exists in Figma - file and page links, the 30 screens and their flow, color/type/shadow tokens for code, the component catalog, brand rules and the motion spec - plus the procedure to re-scan Figma (weekly, or on request) and update this skill. Use for any question about NOPSIS colors, fonts, spacing, components, screens, flow, brand rules or motion values, and whenever the user says "scan the design system", "what changed in Figma", "update the DS".
---

# NOPSIS Design System

This skill is the **living copy** of the Design System in Figma. Figma is the source of truth; this skill is
its snapshot in words and code-ready values. It is updated by scanning (below) — never by memory or by eye.

## What's inside

| File | Holds | Read it when |
|---|---|---|
| `references/figma-file.md` | file key, Build and Design System page links | you need a link or a node id |
| `references/screens.md` | the 30 screens, what each one is, where it leads, navigation shape | building a screen, wiring navigation, adding a screen in Figma |
| `references/tokens.md` | colors (paint styles), type styles, hard shadows, radius, border as `src/theme` code | any styling |
| `references/components.md` | every component, its props and variants, usage notes | building or using a component |
| `references/brand.md` | the 9 non-negotiable brand rules | before every build and every Figma edit |
| `references/motion.md` | the Motion board: onboarding loops, live moments, Reanimated translation | any animation |
| `snapshot/ds-snapshot.json` | the last full machine scan (ids, values, components, screens, links) | diffing; exact ids |
| `CHANGELOG.md` | what changed at each scan | "what changed?" |
| `tools/ds-diff.mjs` | compares two snapshots; tells the age of the last scan | the scan procedure |

Facts that are easy to get wrong:
- Colors are **paint styles**, not Figma variables (`tokens.js` returns `[]` — expected).
- Components live on page **Design System** (section "Design System"); the icon components (`Icon/<name>`) may
  still live on the older page "NOPSIS — Design System & Screens". `scan-ds.js` reads every page whose name contains "Design System".
- No black or grey buttons: buttons are white or colored, outline + hard shadow always black. Selected = colored fill (green) + ink text + black outline and hard shadow. No black or grey button/selected fills. Pale volt (`voltSoft`) only for warnings (D09a2/D09b). See brand.md rule 6.

## Scan rule — weekly, or when asked

**When:** (a) the user asks ("scan the design system", "sync with Figma", "what changed"), or (b) at the start of
any NOPSIS task when the last scan is **7 days old or more** — check with:

```
node .claude/skills/nopsis-design-system/tools/ds-diff.mjs --age .claude/skills/nopsis-design-system/snapshot/ds-snapshot.json
```

`"due": true` → scan before doing the task (tell the user in one line that you are doing it and why).
If the bridge is not connected, say the scan is overdue and continue only with read-only answers from this skill.

**How (read-only — a scan never writes to Figma):**
1. `node figma-bridge/run.js --status` → `connected: true`, `fileName: "NOPSIS"`.
2. `node figma-bridge/run.js figma-bridge/scripts/scan-ds.js --timeout=300000 > /tmp/ds-new.json`
   (on Windows use the session scratch folder). Check `"ok": true`.
   If it times out (a busy file), wait until `--status` shows `busy:false`, then scan in parts:
   `--set "PAGES=^Design System$" --set SKIP_SCREENS=1`, and carry the skipped pages / screens over from the
   previous snapshot (say so in the CHANGELOG entry).
3. `node .claude/skills/nopsis-design-system/tools/ds-diff.mjs .claude/skills/nopsis-design-system/snapshot/ds-snapshot.json /tmp/ds-new.json`
4. No changes → only replace `snapshot/ds-snapshot.json` (new date) and add `- <date>: scan, no changes` to `CHANGELOG.md`.
5. Changes → for each one, update the reference file that owns it:
   paint/text/effect style → `tokens.md` (and the app's `src/theme`), component/props/variants → `components.md`,
   screens/links → `screens.md`, a new rule written on the Design System page → `brand.md` or `motion.md`.
   Values come from the snapshot JSON, never retyped from a screenshot. Then replace the snapshot and append the
   diff to `CHANGELOG.md` under the date.
6. Report: the diff in short, which files you updated, and which **code** must follow (components/screens using a
   changed token or component). A change in a shared component affects every screen — say so explicitly.

## Using the Design System

- In code: only tokens from `tokens.md` and components from `components.md`. A value not in the Design System
  does not enter the code; if a screen seems to need one, check the node in Figma (`screen.js`) — it is either a
  node-level override (use it, note it) or missing from the DS (report it).
- In Figma: new screens are built only from these components and styles (see the `nopsis-figma-pages` skill).
- Brand rules in `brand.md` apply to both.
