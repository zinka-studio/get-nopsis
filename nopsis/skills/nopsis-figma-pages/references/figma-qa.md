# Figma QA checklist (before "updated in Figma")

Run on every frame you created or changed. Export at 1× and look; check numbers in the script output, not by eye.

## Components and styles
- [ ] Every repeated element is a **linked instance** of a Design System component (no detached copies, no look-alikes).
- [ ] Instance count before and after a move/copy is equal; broken main components = 0.
- [ ] Every text node uses a NOPSIS text style; every fill/stroke a NOPSIS paint style; every shadow a NOPSIS effect style.
- [ ] No leftover placeholder ("Label", "Title", empty text) from a component default.

## Brand
- [ ] Exactly one volt primary action. Orange is not a button fill or shadow.
- [ ] One orange Caveat marker note, rotated −4…−8°, pointing at what matters; not touching other text or borders.
- [ ] No black or grey button / chip / tag / selected fill; outlines and hard shadows are black. Selected = green + ink text; pale volt only for warnings.
- [ ] Light screen (dark only for the audition camera).
- [ ] Lists are hairline rows, not cards inside cards.

## Layout and text
- [ ] Buttons and tags don't wrap to two lines; text doesn't overflow its box.
- [ ] Line breaks don't leave a short word hanging or split a unit of meaning.
- [ ] Repeated items (rows, cards) share height, alignment and icon position — check the numbers.
- [ ] Nothing sits accidentally flush against a frame edge; 20 px side gutter on screens.
- [ ] `clipsContent` is false on screens unless the design needs a clip.
- [ ] Hidden layers are intentional (`visible = false`), nothing hidden by mistake.

## Flow and naming
- [ ] Frame named `D<n> · <Name>`; placed in its row; row label present.
- [ ] Prototype link on the real button; `→ …` caption under the frame; `screens.md` updated.
- [ ] No native annotations or reviewer notes inside screens on pages meant for the team.

## One fix = check the whole file
A bug found in one place (stretched arrow, unlinked instance, wrong selected color) is searched for on every
screen and fixed everywhere; report how many places were fixed.
