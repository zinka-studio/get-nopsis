// Shared helper (concatenate before scripts that need it): find a node by id ("123:456") or by exact name.
// Optional PAGE (name) limits the search; default searches "Build", then "Design System", then every page.
async function findTarget(target, pageName) {
  if (/^\d+:\d+$/.test(target)) { const n = await figma.getNodeByIdAsync(target); if (n) return n; }
  const order = [];
  const byName = n => figma.root.children.find(p => p.name === n);
  if (pageName) { const p = byName(pageName); if (!p) throw new Error('no page named ' + pageName); order.push(p); }
  else { for (const n of ['Build', 'Design System']) { const p = byName(n); if (p) order.push(p); } for (const p of figma.root.children) if (!order.includes(p)) order.push(p); }
  for (const p of order) {
    await p.loadAsync();
    const hit = p.findOne(n => n.name === target);
    if (hit) return hit;
  }
  throw new Error('node not found: ' + target);
}
