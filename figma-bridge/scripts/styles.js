// Local text, effect and paint styles with exact values.
// node run.js scripts/styles.js > styles.json
const toHex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
const vars = await figma.variables.getLocalVariablesAsync();
const vName = id => (vars.find(v => v.id === id) || {}).name || id;
const lh = l => l.unit === 'AUTO' ? 'auto' : l.unit === 'PERCENT' ? l.value + '%' : l.value;
const ls = l => l.unit === 'PERCENT' ? l.value + '%' : l.value;
const text = (await figma.getLocalTextStylesAsync()).map(s => ({
  name: s.name, fontFamily: s.fontName.family, fontStyle: s.fontName.style, fontSize: s.fontSize,
  lineHeight: lh(s.lineHeight), letterSpacing: ls(s.letterSpacing), textCase: s.textCase, textDecoration: s.textDecoration,
  paragraphSpacing: s.paragraphSpacing || 0, description: s.description || undefined,
  boundVariables: s.boundVariables ? Object.fromEntries(Object.entries(s.boundVariables).map(([k, v]) => [k, vName(v.id)])) : undefined,
}));
const effect = (await figma.getLocalEffectStylesAsync()).map(s => ({
  name: s.name, effects: s.effects.map(e => ({ type: e.type, visible: e.visible, radius: e.radius, spread: e.spread, offset: e.offset, color: e.color ? toHex(e.color) : undefined, opacity: e.color ? e.color.a : undefined })),
}));
const paint = (await figma.getLocalPaintStylesAsync()).map(s => ({
  name: s.name, paints: s.paints.map(p => p.type === 'SOLID' ? { type: 'SOLID', color: toHex(p.color), opacity: p.opacity, variable: p.boundVariables && p.boundVariables.color ? vName(p.boundVariables.color.id) : undefined } : { type: p.type }),
}));
return { text, effect, paint };
