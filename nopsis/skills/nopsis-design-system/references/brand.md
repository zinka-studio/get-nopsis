# Brand rules (non-negotiable)

1. **Light app.** Dark is only the audition camera view (D15, D15c).
2. **Volt is the one primary action per screen.** Orange (`flare`) is never a button background or a button shadow.
3. Fonts: **Bagel Fat One** for display headlines (+3% tracking), **Supreme** for everything else,
   **Caveat** only for the orange hand-written marker notes.
4. Ink border 2 px, radius 4, hard shadows (no blur). Pressed = shadow collapses, element moves into the shadow.
5. **One orange marker note per screen** (Caveat, `text.listen`, rotated −4…−8°): it points at the thing that
   matters ("your line!", "pick one!", "no peeking!"). Copy comes from the design — don't invent new notes.
6. **No black buttons.** A button, chip, tag or selected row is white or colored — never black, never grey.
   Its outline and hard shadow are always black (ink), never grey. Selected = colored fill (green) + ink text + black outline and hard shadow. No black or grey button/selected fills. Pale volt (`voltSoft`) only for warnings (D09a2/D09b).
   Colors besides volt: `punch` (secondary button, heard-so-far), `green` (selected chips and rows, Memorize),
   `violet` (tags, hint ring, your-line rail, Rehearse). D10 modes: Memorize green, Rehearse violet, Audition punch.
   Screen background is `cream` (#FAF6EE); surfaces are white. The audition camera / prompter night views stay dark.
7. Fewer boxes: lists are hairline rows, not cards inside cards. Icons may sit in their square tiles.
8. **Clip only where Figma clips.** A frame with `clipsContent: false` lets content stick out (rotated stickers,
   tickets, shadows). Do not add `overflow: hidden` anywhere Figma doesn't.
9. Copy is final English from the design. Don't add claims, features or screens.
