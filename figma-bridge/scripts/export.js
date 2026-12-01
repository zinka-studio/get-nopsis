// Export one node (or every direct child of it with EACH=1) as PNG / SVG / PDF.
// node run.js scripts/_find.js scripts/export.js --set TARGET="D13 · Rehearse" [--set FORMAT=PNG] [--set SCALE=3] [--set EACH=1] --out=exports
// PNG of a whole screen at SCALE=1 is the reference image for visual verification.
// Icons and vector art: FORMAT=SVG. Exports follow Figma's own clipping: a frame with clipsContent=false
// exports with whatever sticks out — never crop it yourself.
if (typeof TARGET === 'undefined') throw new Error('set TARGET (node id or exact name)');
const root = await findTarget(TARGET, typeof PAGE !== 'undefined' ? PAGE : null);
const fmt = (typeof FORMAT !== 'undefined' ? FORMAT : 'PNG').toUpperCase();
const scale = typeof SCALE !== 'undefined' ? +SCALE : (fmt === 'PNG' ? 2 : 1);
const nodes = typeof EACH !== 'undefined' && 'children' in root ? root.children : [root];
const files = [];
for (const n of nodes) {
  await step();
  const settings = fmt === 'PNG' ? { format: 'PNG', constraint: { type: 'SCALE', value: scale } } : { format: fmt };
  const bytes = await n.exportAsync(settings);
  files.push({ name: n.name.replace(/\s+/g, ' ').trim() + (fmt === 'PNG' && scale !== 1 ? '@' + scale + 'x' : '') + '.' + fmt.toLowerCase(), base64: figma.base64Encode(bytes) });
}
return { files };
