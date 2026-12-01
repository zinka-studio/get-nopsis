// All local variable collections with every mode, resolved values and aliases.
// node run.js scripts/tokens.js > tokens.json
const toHex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('') + (c.a !== undefined && c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, '0') : '');
const fmt = (v, type) => (v && v.type === 'VARIABLE_ALIAS') ? { alias: v.id } : type === 'COLOR' ? toHex(v) : v;
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const vars = await figma.variables.getLocalVariablesAsync();
const nameById = Object.fromEntries(vars.map(v => [v.id, v.name]));
const out = [];
for (const c of cols) {
  const rows = [];
  for (const id of c.variableIds) {
    await step();
    const v = vars.find(x => x.id === id); if (!v) continue;
    const values = {};
    for (const m of c.modes) {
      const raw = v.valuesByMode[m.modeId];
      const f = fmt(raw, v.resolvedType);
      values[m.name] = f && f.alias ? { alias: nameById[f.alias] || f.alias } : f;
    }
    rows.push({ name: v.name, type: v.resolvedType, scopes: v.scopes, description: v.description || undefined, values });
  }
  out.push({ collection: c.name, modes: c.modes.map(m => m.name), variables: rows });
}
return out;
