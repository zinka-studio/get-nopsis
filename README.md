# get-nopsis — the NOPSIS design agent + Figma bridge

Everything the NOPSIS app team needs to build the app from Figma with Claude Code, on a free Figma account.

```
get-nopsis/
├── README.md                 ← you are here: install + first run
├── figma-bridge/             ← local bridge: Claude Code ⇄ Figma Desktop (no paid seat, local fonts work)
│   ├── server.js · run.js · plugin/   (see figma-bridge/README.md)
│   └── scripts/              ← pages · styles · tokens · screen · export · scan-ds · lib/build.js
└── nopsis/
    ├── nopsis.md             ← the agent "nopsis"
    └── skills/
        ├── nopsis-design-system/   ← the Design System (tokens, components, screens + flow, brand, motion) + weekly scan
        ├── nopsis-figma-to-react/  ← measured Figma → React Native (Expo) build + verification
        ├── nopsis-figma-pages/     ← creating pages, screens and states inside Figma
        ├── motion/                 ← motion craft: name, audit, review
        └── kinetic-typography/     ← headline / text reveals
```

Figma file: **NOPSIS** — `https://www.figma.com/design/vzrqkFpBydrIq29m7FpB7H/NOPSIS`
- **Build** page (final screens + prototype flow): `?node-id=18261-6700`
- **Design System** page (styles, components, Motion board): `?node-id=18261-6693`

## Install (once)

In the root of your app repo:

```
<repo>/
├── figma-bridge/                 ← copy get-nopsis/figma-bridge here
└── .claude/
    ├── agents/nopsis.md          ← copy get-nopsis/nopsis/nopsis.md
    └── skills/                   ← copy every folder of get-nopsis/nopsis/skills/
```

1. **Fonts on your OS** (Figma needs them to render text): Bagel Fat One (Google Fonts), Supreme (Fontshare —
   Regular, Italic, Bold, Extrabold), Caveat Bold (Google Fonts). Also add the same files to `assets/fonts/` for `expo-font`.
2. **Figma:** open the file link → *Duplicate to your drafts* (dev plugins don't run on view-only files). Keep the
   name **NOPSIS**. In Figma Desktop: Plugins → Development → *Import plugin from manifest…* →
   `figma-bridge/plugin/manifest.json`. Details and troubleshooting: `figma-bridge/README.md`.
3. **Node 18+.** No `npm install` for the bridge.
4. **App stack:** Expo SDK 52+, `@react-navigation/native-stack`, `react-native-reanimated` 3,
   `react-native-svg`, `expo-font`, `expo-haptics`, `react-native-safe-area-context`.

## Every session

```
node figma-bridge/server.js            # terminal 1, leave running
```
Figma Desktop → your NOPSIS copy → Plugins → Development → **NOPSIS Bridge** (keep the window open).

```
node figma-bridge/run.js --status      # "connected": true, "fileName": "NOPSIS"
claude --agent nopsis                  # or, inside Claude Code: "use the nopsis agent to …"
```

The agent introduces itself: what it can do and how to ask. Ask "what can you do?" any time to see it again.

## What to ask
- "Build the design system in code" → theme + all components + a DesignSystem screen
- "Build D13 · Rehearse" / "Build row 4" → measured screens, each checked against a Figma export
- "Wire the navigation" → React Navigation from the flow on the Build page
- "Add the D02 onboarding loop" / "Review the animations in src/screens" → motion
- "Scan the design system" / "What changed in Figma?" → rescan, diff, update tokens (also automatic once a week)
- "Add an empty-library screen in Figma" / "Make a v3 page with these fixes: …" → new screens inside Figma

## Updating the agent's knowledge
The Design System skill (`.claude/skills/nopsis-design-system/`) is a living copy of Figma: the agent rescans
weekly (or when asked), writes the diff to its `CHANGELOG.md`, and updates its reference files. Commit those
changes with your code so the whole team shares the same snapshot.
