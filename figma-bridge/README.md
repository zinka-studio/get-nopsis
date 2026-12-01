# NOPSIS Bridge — Figma ⇄ Claude Code, on a free Figma account

A tiny local bridge that lets Claude Code read (and, if you want, edit) the NOPSIS Figma file through the
**Figma Plugin API running on your own computer**. No paid seat, no Dev Mode, no cloud MCP needed.

Why not the official Figma MCP / REST API?
- The REST API is read-only and returns no local-font rendering.
- The cloud MCP runs in Figma's cloud, so it **cannot load fonts installed on your machine**. NOPSIS uses
  **Supreme** (local) — anything touching its text fails there with "font could not be loaded".
- A development plugin runs inside Figma Desktop on your machine, so every installed font is available.

```
Claude Code ──node run.js script.js──► server.js (127.0.0.1:3855) ◄──polls── NOPSIS Bridge plugin (Figma Desktop)
            ◄──────── JSON result ────                              ──result──►
```

## Requirements
- Figma **Desktop** app (the browser version can't run development plugins). Any plan, free included.
- Node.js 18+. No npm install — the bridge uses only Node built-ins.
- Fonts installed locally: **Bagel Fat One**, **Supreme** (all weights used in the file), **Caveat**.
  Without them Figma substitutes fonts and every measurement of text is wrong.

## One-time setup
1. **Duplicate the NOPSIS file to your drafts.** Development plugins do not run on files you can only view.
   Open the file link from the top-level `README.md` → file menu → *Duplicate to your drafts*. Keep the file name **NOPSIS**
   (the bridge refuses to run on any other file name — see *Safety*).
2. In Figma Desktop: **Plugins → Development → Import plugin from manifest…** → pick `figma-bridge/plugin/manifest.json`.
   This is per account; after it, the plugin is available in every file.

## Every session
1. Start the server (leave it running in its own terminal):
   ```
   node figma-bridge/server.js
   ```
2. In Figma Desktop, open your NOPSIS copy → **Plugins → Development → NOPSIS Bridge**. The small window
   must say *Connected · NOPSIS · …*. Keep it open (you can collapse it).
3. Check from the terminal:
   ```
   node figma-bridge/run.js --status
   ```
   `"connected": true` and `session.fileName: "NOPSIS"` means you are ready.

## Ready-made scripts (`scripts/`)
| Script | What it returns | Example |
|---|---|---|
| `pages.js` | pages and their top-level frames/sections | `node run.js scripts/pages.js --set PAGE="Build"` |
| `tokens.js` | every variable collection, mode, resolved value and alias | `node run.js scripts/tokens.js > tokens.json` |
| `styles.js` | text styles (font, size, line-height, letter-spacing, case), effect styles (hard shadows), paint styles | `node run.js scripts/styles.js > styles.json` |
| `_find.js` + `screen.js` | the full tree of one node: geometry incl. **rotation, renderBounds, strokeWeight/strokeAlign, clipsContent**, auto-layout, constraints, fills, effects, bound variables, text runs, instance → component + variant props, prototype reactions | `node run.js scripts/_find.js scripts/screen.js --set TARGET="D13 · Rehearse" > d13.json` |
| `_find.js` + `export.js` | PNG / SVG / PDF exports written to `--out` | `node run.js scripts/_find.js scripts/export.js --set TARGET="D13 · Rehearse" --set SCALE=1 --out=exports` |

| `scan-ds.js` | full Design System snapshot: styles, components + variants + props, icons, Build screens + flow links | `node run.js scripts/scan-ds.js --timeout=300000 > ds-new.json` |
| `lib/build.js` + your script | helpers for **writing** new screens from the Design System (`nopsis()`, `C()`, `T()`, `screen()`, `note()`…) | `node run.js scripts/lib/build.js my-screen.js` |

`TARGET` is an exact layer name or a node id (`18124:2733`). `_find.js` searches `Build`, then `Design System`, then every page.

## Writing your own script
A script is the body of an async function. In scope: `figma` (Plugin API), `info()`, `progress(msg)`,
`step()`, `walk(root, visit)`, `findAllSafe(root, pred)`, `tick()`. `return` any JSON-able value.

```js
// count instances per component on the Build page
const page = figma.root.children.find(p => p.name === 'Build'); await page.loadAsync();
const counts = {};
for (const n of await findAllSafe(page, n => n.type === 'INSTANCE')) {
  const mc = await n.getMainComponentAsync(); const k = mc ? (mc.parent.type === 'COMPONENT_SET' ? mc.parent.name : mc.name) : 'detached';
  counts[k] = (counts[k] || 0) + 1;
}
return counts;
```

Rules that keep Figma responsive:
- In loops over many nodes call `await step()` or use `walk` / `findAllSafe`. A bare `node.findAll()` over a big page is one
  blocking call and Figma shows "plugin not responding".
- One job at a time. If a job times out, **do not resend it** — run `--status`, wait, or reopen the plugin and `--reset`.
- Keep jobs small: one screen per job, not the whole page.

## Safety
- Every job is prefixed with a guard: if the open file is not named `NOPSIS`, nothing runs and you get `WRONG_FILE`.
  Override with the env var `EXPECT_FILE` only if you know why.
- The server listens on `127.0.0.1` only; the plugin's network access is limited to `http://localhost:3855`.
- Treat the Design file as **read-only** unless you deliberately want to change your own copy. The extract scripts never write.

## Troubleshooting
| Symptom | Fix |
|---|---|
| `bridge server not running` | start `node server.js` |
| `plugin is not open in Figma` | open Plugins → Development → NOPSIS Bridge in the NOPSIS file |
| `WRONG_FILE` | the plugin is open in another file; open it in NOPSIS (the newest window wins) |
| `busy` / timeout | don't resend; `--status`; if stuck, close + reopen the plugin, then `node run.js --reset` |
| first job after opening the plugin hangs | Figma is still loading the file. Wait for it (`--status`), don't resend; later jobs take milliseconds |
| text looks wrong / font errors | install Bagel Fat One, Supreme, Caveat and restart Figma |
