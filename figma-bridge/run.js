#!/usr/bin/env node
// NOPSIS Bridge CLI — sends a Plugin API script to the NOPSIS Bridge plugin open in Figma Desktop.
//
//   node run.js <script.js> [more.js ...] [--timeout=ms] [--out=dir] [--set NAME=value ...]
//   node run.js --status      connection, open file, current job
//   node run.js --reset       forget a stuck job (after closing/reopening the plugin)
//
// Files are concatenated in order and run inside an async function with these in scope:
//   figma, info(), progress(msg), step(), walk(root, visit), findAllSafe(root, pred), tick()
// `return` a JSON-able value. In long loops call `await step()` (or use walk/findAllSafe) so the job
// yields to Figma and stops itself at its budget instead of freezing the app.
//
// Safety: every script is guarded. If the open Figma file is not named EXPECT_FILE (default "NOPSIS"),
// nothing runs and the result is WRONG_FILE. Set EXPECT_FILE="" to disable (not recommended).
//
// --set NAME=value   defines `const NAME = "value"` before the scripts (e.g. --set TARGET="D13 · Rehearse").
// --out=dir          if the result has { files: [{ name, base64 }] }, those files are written to dir.
// Never resend a job that timed out: check --status first.
const fs = require('fs');
const http = require('http');
const path = require('path');

const argv = process.argv.slice(2);
const PORT = +process.env.BRIDGE_PORT || 3855;
const EXPECT = process.env.EXPECT_FILE === undefined ? 'NOPSIS' : process.env.EXPECT_FILE;

const req = (p, method, data) => new Promise((resolve, reject) => {
  const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method, headers: { 'Content-Type': 'application/json' } }, res => {
    let d = ''; res.setEncoding('utf8'); res.on('data', c => d += c); res.on('end', () => { if (res.statusCode >= 400) process.exitCode = 1; resolve(d); });
  });
  r.on('error', reject); if (data) r.write(data); r.end();
});

function parse() {
  const files = [], sets = []; let timeout = 120000, out = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--timeout=')) timeout = +a.slice(10);
    else if (a.startsWith('--out=')) out = a.slice(6);
    else if (a === '--set') sets.push(argv[++i]);
    else if (!a.startsWith('--')) files.push(a);
  }
  return { files, sets, timeout, out };
}

function writeFiles(dir, value) {
  if (!dir || !value || !Array.isArray(value.files)) return value;
  fs.mkdirSync(dir, { recursive: true });
  const written = [];
  for (const f of value.files) {
    const safe = String(f.name).replace(/[\\/:*?"<>|]+/g, '_');
    fs.writeFileSync(path.join(dir, safe), Buffer.from(f.base64, 'base64'));
    written.push(path.join(dir, safe));
  }
  return { ...value, files: undefined, written };
}

(async () => {
  try {
    const first = argv[0];
    if (!first || first === '--status') return console.log(await req('/status', 'GET'));
    if (first === '--reset') return console.log(await req('/reset', 'POST', '{}'));
    const { files, sets, timeout, out } = parse();
    if (!files.length) { console.error('no script files given'); process.exitCode = 1; return; }
    const defs = sets.map(s => { const k = s.indexOf('='); return 'const ' + s.slice(0, k) + ' = ' + JSON.stringify(s.slice(k + 1)) + ';'; }).join('\n');
    const guard = EXPECT ? 'if (figma.root.name !== ' + JSON.stringify(EXPECT) + ") return 'WRONG_FILE: open file is ' + figma.root.name;\n" : '';
    const code = guard + defs + '\n' + files.map(f => fs.readFileSync(f, 'utf8')).join('\n;\n');
    const raw = await req('/run', 'POST', JSON.stringify({ code, timeout }));
    let res; try { res = JSON.parse(raw); } catch (_) { return console.log(raw); }
    if (res && res.ok && out) res.value = writeFiles(out, res.value);
    console.log(JSON.stringify(res, null, process.env.PRETTY ? 1 : 0));
  } catch (e) {
    console.log(JSON.stringify({ ok: false, value: 'bridge server not running: ' + e.message + ' — start it with: node server.js' }));
    process.exitCode = 1;
  }
})();
