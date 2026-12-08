# Components (Design System page)

Build these in `src/components/` with the same names and props. Variants = props.

| Component | Props / variants | Notes |
|---|---|---|
| Button | Label, Show icon, Icon, Style: Primary·Secondary·Dark·Danger·Ghost·Link, Size: L·M | 2px ink border, hard shadow md, radius 4. Primary = volt, **one per screen**. Style "Dark" is now punch (name kept). |
| Icon Button | Icon, Style: Outline·Volt·Dark·Plain | 44–48 px. Style "Dark" is now white (name kept) |
| Chip | Label, Show icon, Icon, State: Default·Selected·Dark·Dark On | States "Dark"/"Dark On" are now green with ink text (names kept) |
| Tag | Label, Color: Volt·Punch·Ink·Outline | Color "Ink" is now violet (name kept). Sticker; on hero moments rotate −4°…+6°, never in lists |
| Text Field | Label, Value, Show action, Show helper, Helper, Action, State: Default·Filled·Focus·Error | |
| OTP Digit | Digit, State: Empty·Active·Filled·Error | |
| Toggle / Toggle Row | On / Title, Subtitle, Value, Control: Off·On·Value | |
| Choice Row | Title, Subtitle, Show subtitle, Kind: Radio·Check, Selected | **Selected = green fill, ink text, ink mark.** Unselected in lists = no box, 1px `border.subtle` bottom hairline |
| Character Row | Name, State: Default·Selected | Selected-with-warning (volt-soft + ⚠) is only for the duplicate-name case |
| Voice Row | Character, Voice, Note | voice name in Marker/M, `text.listen` |
| List Row | Index, Title, Subtitle, Icon, Type: Scene·Option | D10 modes: Memorize green, Rehearse violet, Audition punch |
| Slider, Progress Steps (Step 1·2·3) | | |
| Top Bar | Overline, Title, Trailing, Type: Brand·Scene·Back | |
| Status Bar, Home Indicator | Theme: Light·Dark | device chrome — don't build, use safe areas |
| Script Line | Name, Line, Type: Partner·You·You hidden·You listening·You partial | You = highlighter swipe; Listening = orange; Heard = pink underline on words said differently; Hidden = redaction bars. You = violet rail; Listening = punch heard-so-far bar |
| Player Dock | Status, Count, Mode: Memorize·Rehearse play·Rehearse pause | Rehearse no longer shows a "listening" label — the active line itself shows progress |
| Hint Button / Hint Timer | Fill 0·57·100 / State: Counting·Ready | ring (violet) fills over 7 s of silence |
| Repeat Button | State: Off·All·One | yellow = on |
| Script Card | Title, Overline, Meta, State: Default·New | library |
| Bottom Action Bar, Sheet Header | Title | |
| Notice Card | Message | warnings only |
| Skeleton · Script | Phase 1·2 | loader loop |
| Image Placeholder | Theme | |
| Marker/Highlight, Circle, Underline, Arrow, Strike, Burst | — | hand-drawn SVGs — export with `FORMAT=SVG`, never redraw |
| Logo, Logo/Google, Logo/Apple | — | export SVG; don't recolour |

Ignore `Toggle Row · v1` and `Player Dock · v1` (superseded).
Two components share a name on the Design System page: `Script Line` and `Top Bar`. The Build screens use the ones
described "NOPSIS version of the wireframe component" (`Script Line` 18189:12722, `Top Bar` 18189:12760);
the older ones (18128:1514, 18127:1524) are not used. The older page "NOPSIS — Design System & Screens" also
holds earlier components with the same names (Button, Chip, Toggle…): use the ones on page Design System.
