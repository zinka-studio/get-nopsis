// NOPSIS build helpers for writing to Figma. Concatenate BEFORE your build script:
//   node run.js scripts/lib/build.js my-screen.js
// Everything comes from the Design System: paint styles, text styles, effect styles, components.
// Nothing here deletes nodes. Helpers:
//   await nopsis()                      → loads styles/components/fonts once; returns { PAGE } (current page)
//   page(name)                          → get-or-create a page (never touches existing content)
//   C(set, variant?)                    → instance of a component (set) by name, variant by "Prop=Value, ..."
//                                         (or by id: C('id:18189:12722', ...); duplicate names → the "NOPSIS version" one)
//   P(inst, { Label: 'Go' })            → set instance props by short name
//   await T(chars, style, color?, o?)   → text with a NOPSIS text style (+ paint style), o: { w, name, align }
//   await fill(node, 'Base/ink')        → bind a paint style; await stroke(node, 'Border/strong')
//   await shadow(node, 'Hard · md')     → bind an effect style
//   await icon(name, color?, size?)     → instance of Icon/<name>
//   await screen(name, { bg, h, w, dark })          → new 390×844 phone frame with Status Bar + Home Indicator
//   AL('VERTICAL', { itemSpacing: 12 }) → auto-layout frame that hugs its content
//   at(parent, node, x, y)              → append + position
//   place(pageNode, frames, y, x0=0, gap=470) → lay frames out in a row
//   await note(frame, text, { x|right, y, rot }) → orange Caveat marker note (one per screen)
//   await rect(name, w, h, style)
const _P = {}, _TS = {}, _EF = {}, _SETS = {}, _ICONS = {};
async function nopsis() {
  for (const s of await figma.getLocalPaintStylesAsync()) _P[s.name.replace(/^NOPSIS\//, '')] = s;
  for (const s of await figma.getLocalTextStylesAsync()) if (s.name.startsWith('NOPSIS/')) _TS[s.name.slice(7)] = s;
  for (const s of await figma.getLocalEffectStylesAsync()) if (s.name.startsWith('NOPSIS/')) _EF[s.name.slice(7)] = s;
  // Fonts load lazily in T(): loading every NOPSIS font up front makes Figma re-lay out all text in the file.
  for (const p of figma.root.children.filter(p => /design system/i.test(p.name))) {
    await p.loadAsync();
    for (const n of await findAllSafe(p, n => n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'), { skip: n => n.type === 'INSTANCE' })) {
      if (/^Icon\//.test(n.name)) _ICONS[n.name.slice(5)] = n;
      else {
        _SETS['id:' + n.id] = n;
        // Same name twice: the one described "NOPSIS version…" (used by the Build screens) wins, else the first found.
        const cur = _SETS[n.name];
        if (!cur || (!/^NOPSIS version/.test(cur.description || '') && /^NOPSIS version/.test(n.description || ''))) _SETS[n.name] = n;
      }
    }
  }
  return { PAGE: figma.currentPage };
}
async function page(name) { let p = figma.root.children.find(x => x.name === name); if (!p) { p = figma.createPage(); p.name = name; } await p.loadAsync(); return p; }
function C(set, variant) {
  const s = _SETS[set]; if (!s) throw new Error('no component "' + set + '". Known: ' + Object.keys(_SETS).join(', '));
  const comp = s.type === 'COMPONENT_SET' ? (variant ? s.children.find(v => v.name === variant) : s.defaultVariant) : s;
  if (!comp) throw new Error('no variant "' + variant + '" in ' + set + '. Variants: ' + s.children.map(v => v.name).join(' | '));
  return comp.createInstance();
}
function P(inst, props) { const defs = inst.componentProperties, o = {}; for (const [k, v] of Object.entries(props)) { const key = Object.keys(defs).find(d => d.split('#')[0] === k); if (!key) throw new Error('no prop ' + k); o[key] = v; } inst.setProperties(o); return inst; }
async function fill(n, style) { if (!_P[style]) throw new Error('no paint style ' + style); await n.setFillStyleIdAsync(_P[style].id); return n; }
async function stroke(n, style, w = 2) { await n.setStrokeStyleIdAsync(_P[style].id); n.strokeWeight = w; n.strokeAlign = 'INSIDE'; return n; }
async function shadow(n, style) { if (!_EF[style]) throw new Error('no effect style ' + style); await n.setEffectStyleIdAsync(_EF[style].id); return n; }
const _FONTS = {};
async function _font(f) { const k = f.family + '/' + f.style; if (!_FONTS[k]) { await figma.loadFontAsync(f); _FONTS[k] = 1; } }
async function T(chars, style, color = 'Text/primary', o = {}) {
  if (!_TS[style]) throw new Error('no text style ' + style + '. Known: ' + Object.keys(_TS).join(', '));
  await _font(_TS[style].fontName); const t = figma.createText(); await t.setTextStyleIdAsync(_TS[style].id); t.characters = chars; await fill(t, color);
  if (o.name) t.name = o.name; if (o.align) t.textAlignHorizontal = o.align;
  if (o.w) { t.resize(o.w, t.height); t.textAutoResize = 'HEIGHT'; }
  return t;
}
async function icon(name, color = 'Text/primary', size = 24) {
  const c = _ICONS[name]; if (!c) throw new Error('no icon Icon/' + name);
  const i = c.createInstance(); i.resize(size, size);
  for (const v of i.findAll(n => 'fills' in n && Array.isArray(n.fills) && n.fills.length && n.type !== 'FRAME' && n.type !== 'INSTANCE')) await fill(v, color);
  return i;
}
async function screen(name, o = {}) {
  const w = o.w || 390, h = o.h || 844;
  const f = figma.createFrame(); f.name = name; f.resize(w, h); f.clipsContent = false; f.cornerRadius = 0;
  await fill(f, o.bg || 'Bg/canvas');
  const sb = C('Status Bar', 'Theme=' + (o.dark ? 'Dark' : 'Light')); f.appendChild(sb); sb.x = 0; sb.y = 0;
  const hi = C('Home Indicator', 'Theme=' + (o.dark ? 'Dark' : 'Light')); f.appendChild(hi); hi.x = 0; hi.y = h - hi.height;
  return f;
}
function AL(dir, o = {}) { const f = figma.createFrame(); f.layoutMode = dir; f.primaryAxisSizingMode = 'AUTO'; f.counterAxisSizingMode = 'AUTO'; f.fills = []; f.clipsContent = false; for (const [k, v] of Object.entries(o)) f[k] = v; return f; }
function at(parent, node, x, y) { parent.appendChild(node); if (x !== undefined) node.x = x; if (y !== undefined) node.y = y; return node; }
function place(pg, frames, y, x0 = 0, gap = 470) { frames.forEach((f, i) => { pg.appendChild(f); f.x = x0 + gap * i; f.y = y; }); }
async function rect(name, w, h, style) { const r = figma.createRectangle(); r.name = name; r.resize(w, h); if (style) await fill(r, style); return r; }
async function note(frame, text, o = {}) {
  const t = await T(text, 'Marker/L', 'Text/listen', { name: 'Marker · note' }); frame.appendChild(t);
  t.rotation = o.rot ?? -5; t.x = o.right !== undefined ? o.right - t.width : (o.x || 20); t.y = o.y || 0; return t;
}
