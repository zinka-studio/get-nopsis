// Full geometry + style tree of one node (a screen, a component, a component set).
// node run.js scripts/_find.js scripts/screen.js --set TARGET="D13 · Rehearse" [--set PAGE="Build"] [--set DEPTH=40] > d13.json
//
// Every node records what you need to rebuild it exactly — never rebuild from x/y/w/h alone:
//   rotation and absoluteRenderBounds (a rotated node's box is NOT its width × height),
//   strokeWeight + strokeAlign (inside/outside changes the visual size), clipsContent (clip ONLY where true),
//   auto-layout (layoutMode, padding, itemSpacing, sizing, align), constraints, effects, bound variables,
//   text characters + text style + per-run overrides, and for instances the main component + variant props.
if (typeof TARGET === 'undefined') throw new Error('set TARGET (node id or exact name)');
const root = await findTarget(TARGET, typeof PAGE !== 'undefined' ? PAGE : null);
const MAX_DEPTH = typeof DEPTH !== 'undefined' ? +DEPTH : 60;
const toHex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const r2 = v => typeof v === 'number' ? Math.round(v * 100) / 100 : v;
const vars = await figma.variables.getLocalVariablesAsync();
const vName = id => (vars.find(v => v.id === id) || {}).name || id;
const styleName = {};
for (const s of [...await figma.getLocalTextStylesAsync(), ...await figma.getLocalEffectStylesAsync(), ...await figma.getLocalPaintStylesAsync()]) styleName[s.id] = s.name;
const sName = id => (typeof id === 'string' && id) ? (styleName[id] || id) : undefined;
const paints = ps => (ps === figma.mixed || !Array.isArray(ps)) ? (ps === figma.mixed ? 'mixed' : undefined) : ps.filter(p => p.visible !== false).map(p => {
  const o = { type: p.type, opacity: p.opacity !== 1 ? r2(p.opacity) : undefined, blend: p.blendMode && p.blendMode !== 'NORMAL' ? p.blendMode : undefined };
  if (p.type === 'SOLID') { o.color = toHex(p.color); if (p.boundVariables && p.boundVariables.color) o.variable = vName(p.boundVariables.color.id); }
  else if (p.type === 'IMAGE') { o.scaleMode = p.scaleMode; o.imageHash = p.imageHash; }
  else if (p.type.startsWith('GRADIENT')) { o.stops = p.gradientStops.map(s => ({ pos: r2(s.position), color: toHex(s.color), a: r2(s.color.a) })); o.transform = p.gradientTransform; }
  return o;
});
const bound = n => n.boundVariables ? Object.fromEntries(Object.entries(n.boundVariables).filter(([k]) => k !== 'fills' && k !== 'strokes').map(([k, v]) => [k, Array.isArray(v) ? v.map(x => vName(x.id)) : vName(v.id)])) : undefined;

async function node(n, depth) {
  await step();
  const o = { id: n.id, name: n.name, type: n.type };
  if (n.visible === false) o.visible = false;
  if ('x' in n) Object.assign(o, { x: r2(n.x), y: r2(n.y), w: r2(n.width), h: r2(n.height) });
  if (n.rotation) o.rotation = r2(n.rotation);
  if (n.absoluteRenderBounds) { const b = n.absoluteRenderBounds, a = n.absoluteBoundingBox; o.renderBounds = { x: r2(b.x), y: r2(b.y), w: r2(b.width), h: r2(b.height) }; if (a) o.absBox = { x: r2(a.x), y: r2(a.y), w: r2(a.width), h: r2(a.height) }; }
  if ('opacity' in n && n.opacity !== 1) o.opacity = r2(n.opacity);
  if ('blendMode' in n && n.blendMode !== 'PASS_THROUGH' && n.blendMode !== 'NORMAL') o.blendMode = n.blendMode;
  if ('fills' in n) { const f = paints(n.fills); if (f && f.length) o.fills = f; if (sName(n.fillStyleId)) o.fillStyle = sName(n.fillStyleId); }
  if ('strokes' in n && n.strokes.length) { o.strokes = paints(n.strokes); o.strokeWeight = n.strokeWeight === figma.mixed ? { t: n.strokeTopWeight, r: n.strokeRightWeight, b: n.strokeBottomWeight, l: n.strokeLeftWeight } : n.strokeWeight; o.strokeAlign = n.strokeAlign; if (n.dashPattern && n.dashPattern.length) o.dash = n.dashPattern; }
  if ('cornerRadius' in n) { if (n.cornerRadius === figma.mixed) o.radius = [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius]; else if (n.cornerRadius) o.radius = n.cornerRadius; }
  if ('effects' in n && n.effects.length) { o.effects = n.effects.filter(e => e.visible !== false).map(e => ({ type: e.type, radius: e.radius, spread: e.spread, offset: e.offset, color: e.color ? toHex(e.color) : undefined, a: e.color ? r2(e.color.a) : undefined })); if (sName(n.effectStyleId)) o.effectStyle = sName(n.effectStyleId); }
  if ('clipsContent' in n) o.clipsContent = n.clipsContent;
  if (n.isMask) o.isMask = true;
  if ('constraints' in n) o.constraints = n.constraints;
  if ('layoutMode' in n && n.layoutMode !== 'NONE') Object.assign(o, { layoutMode: n.layoutMode, wrap: n.layoutWrap, padding: [n.paddingTop, n.paddingRight, n.paddingBottom, n.paddingLeft], itemSpacing: n.itemSpacing, counterSpacing: n.counterAxisSpacing || undefined, primaryAlign: n.primaryAxisAlignItems, counterAlign: n.counterAxisAlignItems });
  if ('layoutSizingHorizontal' in n) { o.sizing = [n.layoutSizingHorizontal, n.layoutSizingVertical]; if (n.layoutPositioning === 'ABSOLUTE') o.absolute = true; if (n.layoutGrow) o.grow = n.layoutGrow; }
  if (n.minWidth || n.maxWidth) o.minMax = [n.minWidth, n.maxWidth, n.minHeight, n.maxHeight];
  const b = bound(n); if (b && Object.keys(b).length) o.vars = b;
  if (n.type === 'TEXT') {
    o.text = n.characters;
    o.textStyle = sName(n.textStyleId) || (n.textStyleId === figma.mixed ? 'mixed' : undefined);
    Object.assign(o, { align: n.textAlignHorizontal, valign: n.textAlignVertical, autoResize: n.textAutoResize, truncate: n.textTruncation !== 'DISABLED' ? n.textTruncation : undefined, maxLines: n.maxLines || undefined });
    const segs = n.getStyledTextSegments(['fontName', 'fontSize', 'lineHeight', 'letterSpacing', 'textCase', 'fills', 'textStyleId']);
    o.runs = segs.map(s => ({ from: s.start, to: s.end, font: s.fontName.family + ' ' + s.fontName.style, size: s.fontSize, lh: s.lineHeight.unit === 'AUTO' ? 'auto' : s.lineHeight.value + (s.lineHeight.unit === 'PERCENT' ? '%' : ''), ls: s.letterSpacing.value + (s.letterSpacing.unit === 'PERCENT' ? '%' : ''), case: s.textCase, color: paints(s.fills), style: sName(s.textStyleId) }));
  }
  if (n.type === 'INSTANCE') {
    const mc = await n.getMainComponentAsync();
    if (mc) { o.component = mc.parent && mc.parent.type === 'COMPONENT_SET' ? mc.parent.name : mc.name; o.variant = mc.name; }
    else o.component = 'DETACHED (main component missing)';
    if (n.componentProperties) o.props = Object.fromEntries(Object.entries(n.componentProperties).map(([k, v]) => [k.split('#')[0], v.value]));
  }
  if (n.type === 'COMPONENT_SET') o.variantProps = n.componentPropertyDefinitions;
  if (n.reactions && n.reactions.length) {
    o.reactions = [];
    for (const r of n.reactions) {
      const actions = [];
      for (const a of r.actions || []) { const d = a.destinationId ? await figma.getNodeByIdAsync(a.destinationId) : null; actions.push({ type: a.type, dest: a.destinationId, destName: d ? d.name : undefined, nav: a.navigation, transition: a.transition }); }
      o.reactions.push({ trigger: r.trigger && r.trigger.type, timeout: r.trigger && r.trigger.timeout, actions });
    }
  }
  if ('children' in n && depth < MAX_DEPTH) { o.children = []; for (const c of n.children) o.children.push(await node(c, depth + 1)); }
  return o;
}
const tree = await node(root, 0);
return { page: (function p(n) { while (n && n.type !== 'PAGE') n = n.parent; return n && n.name; })(root), tree };
