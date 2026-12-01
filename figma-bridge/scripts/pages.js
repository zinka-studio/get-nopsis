// List pages and the top-level frames / sections on each (or only on PAGE if set).
// node run.js scripts/pages.js [--set PAGE="Build"]
const only = typeof PAGE !== 'undefined' ? PAGE : null;
const out = [];
for (const p of figma.root.children) {
  if (only && p.name !== only) continue;
  await p.loadAsync();
  const kids = [];
  for (const n of p.children) {
    await step();
    const row = { id: n.id, name: n.name, type: n.type, x: Math.round(n.x), y: Math.round(n.y), w: Math.round(n.width), h: Math.round(n.height) };
    if (n.type === 'SECTION' || (n.type === 'FRAME' && n.children && n.children.length && n.children.every(c => c.type === 'FRAME' || c.type === 'TEXT' || c.type === 'CONNECTOR'))) {
      row.children = n.children.map(c => ({ id: c.id, name: c.name, type: c.type }));
    }
    kids.push(row);
  }
  out.push({ id: p.id, name: p.name, children: kids });
}
return { fileName: figma.root.name, fileKey: figma.fileKey || null, pages: out };
