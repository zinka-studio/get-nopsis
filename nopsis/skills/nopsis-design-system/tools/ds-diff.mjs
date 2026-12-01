#!/usr/bin/env node
// Compare two Design System snapshots made by figma-bridge/scripts/scan-ds.js.
//   node ds-diff.mjs <old-snapshot.json> <new-snapshot.json>          → markdown report on stdout
//   node ds-diff.mjs --age <snapshot.json>                             → days since that scan (for the weekly rule)
// Accepts the raw run.js output ({ ok, value }) or the bare snapshot object. Node 18+, no dependencies.
import fs from 'node:fs';

const load = p => { const j = JSON.parse(fs.readFileSync(p, 'utf8')); return j && j.value && j.value.scannedAt ? j.value : j; };
const args = process.argv.slice(2);

if (args[0] === '--age') {
  if (!args[1] || !fs.existsSync(args[1])) { console.log(JSON.stringify({ exists: false, days: null, due: true })); process.exit(0); }
  const s = load(args[1]); const days = (Date.now() - Date.parse(s.scannedAt)) / 864e5;
  console.log(JSON.stringify({ exists: true, scannedAt: s.scannedAt, days: Math.round(days * 10) / 10, due: days >= 7 }));
  process.exit(0);
}
if (args.length < 2) { console.error('usage: node ds-diff.mjs <old.json> <new.json> | --age <snapshot.json>'); process.exit(2); }

const A = load(args[0]), B = load(args[1]);
const out = [`# Design System changes`, ``, `${A.scannedAt} → ${B.scannedAt}`, ``];
let total = 0;
function section(title, a, b, key, view) {
  const ma = new Map(a.map(x => [x[key], x])), mb = new Map(b.map(x => [x[key], x]));
  const added = [...mb.keys()].filter(k => !ma.has(k)), removed = [...ma.keys()].filter(k => !mb.has(k));
  const changed = [...mb.keys()].filter(k => ma.has(k) && JSON.stringify(view(ma.get(k))) !== JSON.stringify(view(mb.get(k))));
  if (!added.length && !removed.length && !changed.length) return;
  out.push(`## ${title}`);
  for (const k of added) out.push(`- **added** \`${k}\` — ${JSON.stringify(view(mb.get(k)))}`);
  for (const k of removed) out.push(`- **removed** \`${k}\``);
  for (const k of changed) out.push(`- **changed** \`${k}\`: ${JSON.stringify(view(ma.get(k)))} → ${JSON.stringify(view(mb.get(k)))}`);
  out.push('');
  total += added.length + removed.length + changed.length;
}
section('Paint styles (colors)', A.styles.paint, B.styles.paint, 'name', s => s.paints);
section('Text styles', A.styles.text, B.styles.text, 'name', s => ({ font: s.font, size: s.size, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, case: s.case }));
section('Effect styles (shadows)', A.styles.effect, B.styles.effect, 'name', s => s.effects);
section('Variables', A.variables || [], B.variables || [], 'name', v => v.type);
section('Components', A.components, B.components, 'name', c => ({ props: c.props, variants: c.variants, w: c.w, h: c.h }));
section('Icons', A.icons || [], B.icons || [], 'name', () => 1);
section('Build screens', A.screens || [], B.screens || [], 'name', s => ({ w: s.w, h: s.h, links: (s.links || []).map(l => l.from + '→' + l.to).sort() }));
if (!total) out.push('No changes.');
else out.push(`**${total} change(s).** Update the matching files in this skill (references/*.md) and the code tokens/components they map to.`);
console.log(out.join('\n'));
