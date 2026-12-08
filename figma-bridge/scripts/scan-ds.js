// Full Design System snapshot: styles, variables, components (+ variants and props), icons, Build screens + flow.
// node run.js scripts/scan-ds.js --timeout=300000 > ds-snapshot.json
// Then: node .claude/skills/nopsis-design-system/tools/ds-diff.mjs <old.json> <new.json>
// Read-only. Components are collected from every page whose name contains "Design System".
const toHex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase() + (c.a !== undefined && c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, '0').toUpperCase() : '');
const r2 = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
const lh = l => l.unit === 'AUTO' ? 'auto' : l.unit === 'PERCENT' ? r2(l.value) + '%' : r2(l.value);
const ls = l => l.unit === 'PERCENT' ? r2(l.value) + '%' : r2(l.value);

progress('styles');
const paint = (await figma.getLocalPaintStylesAsync()).map(s => ({ id: s.id, name: s.name, paints: s.paints.map(p => p.type === 'SOLID' ? { color: toHex(p.color), opacity: p.opacity !== 1 ? r2(p.opacity) : undefined } : { type: p.type }) }));
const text = (await figma.getLocalTextStylesAsync()).map(s => ({ id: s.id, name: s.name, font: s.fontName.family + ' ' + s.fontName.style, size: s.fontSize, lineHeight: lh(s.lineHeight), letterSpacing: ls(s.letterSpacing), case: s.textCase, decoration: s.textDecoration }));
const effect = (await figma.getLocalEffectStylesAsync()).map(s => ({ id: s.id, name: s.name, effects: s.effects.filter(e => e.visible !== false).map(e => ({ type: e.type, x: e.offset && e.offset.x, y: e.offset && e.offset.y, blur: e.radius, spread: e.spread, color: e.color ? toHex(e.color) : undefined })) }));
const vars = [];
for (const c of await figma.variables.getLocalVariableCollectionsAsync()) for (const id of c.variableIds) { const v = await figma.variables.getVariableByIdAsync(id); if (v) vars.push({ collection: c.name, name: v.name, type: v.resolvedType }); }

const components = [], icons = [];
// --set PAGES=<regex> limits which pages are read (the old page "NOPSIS — Design System & Screens" is huge and can
// freeze Figma); merge the skipped pages from the previous snapshot with tools/ds-diff.mjs --merge.
const PAGE_RE = new RegExp(typeof PAGES !== 'undefined' ? PAGES : 'design system', 'i');
for (const p of figma.root.children.filter(p => PAGE_RE.test(p.name))) {
  await p.loadAsync(); progress('components on ' + p.name);
  const found = await findAllSafe(p, n => n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent.type !== 'COMPONENT_SET'), { skip: n => n.type === 'INSTANCE' });
  for (const n of found) {
    await step();
    let sec = n.parent; while (sec && sec.type !== 'SECTION' && sec.type !== 'PAGE') sec = sec.parent;
    if (/^Icon\//.test(n.name)) { icons.push({ id: n.id, name: n.name, page: p.name }); continue; }
    const defs = n.componentPropertyDefinitions || {};
    components.push({
      id: n.id, name: n.name, type: n.type, page: p.name, section: sec && sec.type === 'SECTION' ? sec.name : undefined,
      w: r2(n.width), h: r2(n.height), description: n.description || undefined,
      props: Object.fromEntries(Object.entries(defs).map(([k, v]) => [k.split('#')[0], v.type === 'VARIANT' ? v.variantOptions : v.type])),
      variants: n.type === 'COMPONENT_SET' ? n.children.map(c => c.name) : undefined,
    });
  }
}

const screens = [];
const B = figma.root.children.find(p => p.name === 'Build');
if (B && typeof SKIP_SCREENS === 'undefined') { // --set SKIP_SCREENS=1 skips the Build walk (merge screens from the previous snapshot)
  await B.loadAsync(); progress('Build');
  const names = {}; for (const f of B.children) names[f.id] = f.name;
  for (const f of B.children.filter(n => n.type === 'FRAME')) {
    await step();
    const links = [];
    // sync findAll per frame: the async walk with getNodeByIdAsync froze Figma on a busy file (8.12)
    for (const n of [f, ...f.findAll(x => x.reactions && x.reactions.length)]) for (const r of n.reactions || []) for (const a of r.actions || []) if (a.destinationId) links.push({ from: n.name, trigger: r.trigger && r.trigger.type, to: names[a.destinationId] || a.destinationId });
    screens.push({ id: f.id, name: f.name, x: r2(f.x), y: r2(f.y), w: r2(f.width), h: r2(f.height), links });
  }
}
return {
  scannedAt: new Date().toISOString(), fileName: figma.root.name, fileKey: figma.fileKey || null,
  pages: figma.root.children.map(p => ({ id: p.id, name: p.name })),
  styles: { paint, text, effect }, variables: vars, components, icons, screens,
};
