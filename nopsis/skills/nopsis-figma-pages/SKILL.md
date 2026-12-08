---
name: nopsis-figma-pages
description: Create new pages, screens and states inside the NOPSIS Figma file through the NOPSIS Bridge - built only from Design System components and styles, placed and named like the existing ones, wired into the prototype flow, checked by export. Use for "add a settings screen in Figma", "make a v3 page with these fixes", "add an empty state for the library", "duplicate D10 with a new layout", "lay out a page for the dev team".
---

# NOPSIS · new pages and screens in Figma

Writing to Figma goes through the local bridge (Supreme is a local font; the cloud Figma MCP can't load it).
Read `nopsis-design-system` first: `components.md`, `tokens.md`, `brand.md`, `screens.md`.

## MUST rules
1. **Don't invent.** Every element is an instance of a Design System component, or a clone of an existing node, or
   text/frames bound to NOPSIS text, paint and effect styles. No raw hex, no new fonts, no new shapes. A pattern the
   DS doesn't have → build it as a component on the Design System page first, name it, report it for approval.
2. **Never touch the source.** Work on a new page, or to the right of everything on an existing page. Don't edit
   or move existing screens unless the user named them. Copy first, then change the copy.
3. **Hide, don't delete.** A part that doesn't apply → `visible = false`. Delete only what this task created, or
   with an explicit request.
4. **Instances stay linked.** Never detach. After moving or copying, check `getMainComponentAsync()` on every
   instance (count before = count after, broken = 0).
5. **Brand rules** from `brand.md`: light, one volt CTA, orange never a button, one marker note, no black buttons
   (white or colored, black outline + shadow), selected = green, fewer boxes, Bagel / Supreme / Caveat only.
6. **Copy comes from the user or the existing design.** Copy you wrote yourself is marked as a proposal in the report.
7. **Annotations are not design.** Notes for reviewers go in a separate frame beside the screen, never inside it,
   and never as native annotations on a page meant for the team or the client.

## Naming and placement (same as Build)
- Frame: `D<number><letter> · <Name>[ · <State>]`, e.g. `D10b · Scene & action · Empty`. Next free letter in that row.
- 390 × 844 (taller only if it scrolls; landscape 844 × 390). `clipsContent = false` on the screen frame.
- Rows: one row per journey stage, screens 470 px apart; a row label text `Row <n> · <Stage>` (Display/M) 90 px
  above the row. A new page for a version: `Design — v<N> (<d.m>)`.
- A new screen in the flow: add its prototype link (`setReactionsAsync`, ON_CLICK → NAVIGATE, DISSOLVE 0.2 s
  ease-out) on the real button, and a grey `→ D…` caption (Label/Caps, Text/muted) 18 px under the frame. Then
  update `screens.md` in the DS skill.

## How to build
```
node figma-bridge/run.js figma-bridge/scripts/lib/build.js my-build.js --timeout=120000
```
`scripts/lib/build.js` gives `nopsis()`, `page()`, `C()`, `P()`, `T()`, `fill()`, `stroke()`, `shadow()`, `icon()`,
`screen()`, `AL()`, `at()`, `place()`, `note()`, `rect()` (see its header). Example:

```js
await nopsis();
const pg = await page('Design — v3 (12.12)');
const f = await screen('D06c · Welcome · Empty search');
at(f, C('Logo'), 20, 58);
at(f, await T('NOTHING HERE\nYET.', 'Display/Poster 60', 'Text/primary', { w: 350, name: 'Title' }), 18, 146);
const cta = P(C('Button', 'Style=Primary, Size=L'), { Label: 'Add a script' }); at(f, cta, 20, 716); cta.resize(350, cta.height);
await note(f, 'start here', { right: 370, y: 680 });
place(pg, [f], 0, 5000);
return { id: f.id };
```

Plugin API traps (learned in this file):
- Load every font of a text node before changing it (`getRangeAllFontNames` → `loadFontAsync`), even for `textAutoResize`.
- Bind styles with `setTextStyleIdAsync` / `setFillStyleIdAsync` / `setEffectStyleIdAsync` — a matching raw value is not a binding.
- `strokeWeight` can be `figma.mixed` (a symbol): check `typeof` before comparing.
- Instance sub-nodes: change through `setProperties` when a prop exists; otherwise override fills/text on the sub-node.
- Loops over many nodes: `await step()`, `walk`, `findAllSafe` — never a bare `findAll` on a page.
- Load only the fonts you use, when you use them (`build.js` does this). Loading every NOPSIS font at once makes
  Figma re-lay out all text in this large file and blocks the plugin for minutes.
- One job at a time; a timed-out job is not resent. The first job after opening the plugin may be slow.

## Check before saying "updated in Figma"
1. Export each changed frame: `export.js --set TARGET="<name>" --set SCALE=1 --out=…` and look at it.
2. Run the checklist in `references/figma-qa.md`.
3. Report: page link, what was built, which components/styles, what is a proposal (copy, new pattern), what is
   still open. Status is "updated in Figma — please review", never "done".
