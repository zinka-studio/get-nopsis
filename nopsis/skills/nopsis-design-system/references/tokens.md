# Design tokens → src/theme

Colors are Figma **paint styles** (there are no Figma variables in this file). Use the semantic names in code;
the base palette is only referenced by them.

```ts
// src/theme/colors.ts
export const base = {
  ink: '#1F1F1F', night: '#121212', night2: '#2B2B2B',
  paper: '#FFFFFB', // was #FCFDE8 (banana) until 2026-12; screens no longer use it (white / cream instead)
  sheet: '#FFFFFF', fog: '#CBDADA', mute: '#5C6464',
  volt: '#F5FF00', voltSoft: '#FBFFB8', voltDeep: '#D9E200',
  flare: '#FF4F00', flareSoft: '#FFE5D6',
  punch: '#FF4081', punchSoft: '#FFE3EC',
  green: '#3DDC84', violet: '#8B6CFF', cream: '#FAF6EE', // added 2026-12-07
  danger: '#C83C00',
} as const;

export const colors = {
  // Screens and bars use base.cream as their background (style NOPSIS/Base/cream); Bg/canvas is legacy.
  bg:     { canvas: '#FEFEFE', surface: '#FFFFFF', inverse: base.ink, subtle: '#F7FF2D' },
  text:   { primary: base.ink, muted: base.mute, inverse: '#EBF7F7', onVolt: base.ink,
            listen: base.flare, heard: base.punch, danger: base.danger },
  action: { primary: base.volt, primaryPressed: base.voltDeep, inverse: base.ink, danger: base.ink },
  accent: { listen: base.flare, listenSoft: base.flareSoft, heard: base.punch, heardSoft: base.punchSoft },
  marker: { highlight: base.volt, highlightSoft: base.voltSoft, pen: base.flare },
  border: { strong: base.ink, subtle: '#EEEFEF', inverse: '#EBF7F7', focus: base.flare },
} as const;
```

```ts
// src/theme/type.ts — Figma letter-spacing % is of the font size; RN letterSpacing is in px.
const ls = (pct: number, size: number) => (pct / 100) * size;
export const type = {
  displayPoster122: { fontFamily: 'BagelFatOne-Regular', fontSize: 122, lineHeight: 112, letterSpacing: ls(3, 122) },
  displayPoster94:  { fontFamily: 'BagelFatOne-Regular', fontSize: 94,  lineHeight: 83,  letterSpacing: ls(3, 94) },
  displayPoster76:  { fontFamily: 'BagelFatOne-Regular', fontSize: 76,  lineHeight: 65,  letterSpacing: ls(3, 76) },
  displayPoster63:  { fontFamily: 'BagelFatOne-Regular', fontSize: 63,  lineHeight: 54,  letterSpacing: ls(3, 63) },
  displayPoster60:  { fontFamily: 'BagelFatOne-Regular', fontSize: 60,  lineHeight: 53,  letterSpacing: ls(3, 60) },
  displayPoster51:  { fontFamily: 'BagelFatOne-Regular', fontSize: 51,  lineHeight: 45,  letterSpacing: ls(3, 51) },
  displayXL: { fontFamily: 'BagelFatOne-Regular', fontSize: 60, lineHeight: 56, letterSpacing: ls(3, 60) },
  displayL:  { fontFamily: 'BagelFatOne-Regular', fontSize: 44, lineHeight: 44, letterSpacing: ls(3, 44) },
  displayM:  { fontFamily: 'BagelFatOne-Regular', fontSize: 32, lineHeight: 34, letterSpacing: ls(3, 32) },
  displayS:  { fontFamily: 'BagelFatOne-Regular', fontSize: 24, lineHeight: 28, letterSpacing: ls(3, 24) },
  uiHeading:  { fontFamily: 'Supreme-Bold',    fontSize: 20, lineHeight: 26, letterSpacing: -0.5 },
  uiBodyL:    { fontFamily: 'Supreme-Regular', fontSize: 17, lineHeight: 24 },
  uiBody:     { fontFamily: 'Supreme-Regular', fontSize: 15, lineHeight: 22 },
  uiBodyBold: { fontFamily: 'Supreme-Bold',    fontSize: 15, lineHeight: 22 },
  uiButton:   { fontFamily: 'Supreme-Bold',    fontSize: 16, lineHeight: 20 },
  uiCaption:  { fontFamily: 'Supreme-Regular', fontSize: 13, lineHeight: 18 },
  scriptYourLine:    { fontFamily: 'Supreme-Bold',    fontSize: 22, lineHeight: 30, letterSpacing: -0.3 },
  scriptPartnerLine: { fontFamily: 'Supreme-Regular', fontSize: 18, lineHeight: 26 },
  scriptDirection:   { fontFamily: 'Supreme-Italic',  fontSize: 13, lineHeight: 20 },
  scriptCharacter:   { fontFamily: 'Supreme-Bold',    fontSize: 12, lineHeight: 16, letterSpacing: ls(6, 12), textTransform: 'uppercase' },
  labelCaps:   { fontFamily: 'Supreme-Bold',      fontSize: 11, lineHeight: 14, letterSpacing: ls(8, 11), textTransform: 'uppercase' },
  labelData:   { fontFamily: 'Supreme-Bold',      fontSize: 14, lineHeight: 18 },
  labelNumber: { fontFamily: 'Supreme-Extrabold', fontSize: 32, lineHeight: 36, letterSpacing: -1 },
  markerXL: { fontFamily: 'Caveat-Bold', fontSize: 46, lineHeight: 34 },
  markerL:  { fontFamily: 'Caveat-Bold', fontSize: 34, lineHeight: 34 },
  markerM:  { fontFamily: 'Caveat-Bold', fontSize: 24, lineHeight: 26 },
  markerS:  { fontFamily: 'Caveat-Bold', fontSize: 18, lineHeight: 20 },
} as const;
```

Percent line-heights were converted (88% of 94 = 83, etc.). A text node can override its style (D01's title uses
lineHeight 98 on Poster 122) — always read the node from Figma, not just its style name.

```ts
// src/theme/shape.ts — hard shadows: no blur, solid offset. RN: draw an offset View behind (iOS shadow
// with radius 0 is close; Android elevation can't do it), e.g. <HardShadow offset={5}>.
export const shadow = {
  sm:    { x: 2, y: 2, color: '#1F1F1F' },
  md:    { x: 5, y: 5, color: '#1F1F1F' },
  lg:    { x: 8, y: 8, color: '#1F1F1F' },
  volt:  { x: 5, y: 6, color: '#8C8C8C' }, // shadow for elements sitting on a volt background
  paper: { x: 5, y: 5, color: '#EBF7F7' }, // shadow on dark (audition)
} as const;
export const radius = { sm: 4, pill: 999 };
export const border = { width: 2, color: '#1F1F1F' };
export const screen = { width: 390, gutter: 20 };
```
