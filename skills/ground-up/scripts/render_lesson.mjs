#!/usr/bin/env node
// render_lesson.mjs: render a /ground-up lesson in headless Chrome and check what a static lint cannot.
// Node 22+ only (global WebSocket), no packages. Drives Chrome over the DevTools Protocol.
// Usage: node render_lesson.mjs <lesson.html> [--out <dir>]
//
// Writes to <dir> (default: <lesson dir>/.checks/<lesson name>/):
//   first-screen.png, first-screen-phone.png, fig-NN.png (before), fig-NN-after.png (after the first control that
//   changes it), fig-NN-end.png (a stepper at its last step),
//   fig-NN-dark.png, contact-sheet.png (light, tiled, numbered), contact-sheet-dark.png, report.json
// Prints one line per finding (FAIL or WARN) and a summary. Exit 1 on any FAIL, 2 if Chrome is unavailable.
// Checks: console errors, horizontal overflow (desktop and 390px phone), rendered SVG text under 12px,
// overlapping or clipped SVG labels, KaTeX errors, every control (button, slider, drag handle, clickable node)
// changes something, and controls in data-link figures update their linked figures.

import { spawn, execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname, basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--out');
if (!file) { console.error('usage: node render_lesson.mjs <lesson.html> [--out <dir>]'); process.exit(2); }
const lesson = resolve(file);
const outArg = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
const out = resolve(outArg || join(dirname(lesson), '.checks', basename(lesson, '.html')));
mkdirSync(out, { recursive: true });

const findings = [];
const FAIL = (rule, msg) => findings.push({ level: 'FAIL', rule, msg });
const WARN = (rule, msg) => findings.push({ level: 'WARN', rule, msg });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const c = [process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'].filter(Boolean);
  for (const p of c) if (existsSync(p)) return p;
  for (const n of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge']) {
    try { return execFileSync('which', [n], { encoding: 'utf8' }).trim(); } catch {}
  }
  return null;
}
const chromePath = findChrome();
if (!chromePath) { console.log('NO-BROWSER: no Chrome/Chromium/Edge found (set CHROME_PATH). Render checks were NOT run.'); process.exit(2); }
if (typeof WebSocket === 'undefined') { console.log('NO-BROWSER: this Node has no global WebSocket (need Node 22+). Render checks were NOT run.'); process.exit(2); }

const profile = mkdtempSync(join(tmpdir(), 'ground-up-chrome-'));
const chrome = spawn(chromePath, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--allow-file-access-from-files',
  '--force-device-scale-factor=1', '--disable-extensions', 'about:blank'], { stdio: 'ignore' });
let wsUrl = null;
for (let k = 0; k < 150 && !wsUrl; k++) {
  const f = join(profile, 'DevToolsActivePort');
  if (existsSync(f)) { const [port, path] = readFileSync(f, 'utf8').split('\n'); if (port && path) wsUrl = `ws://127.0.0.1:${port}${path}`; }
  if (!wsUrl) await sleep(100);
}
const cleanup = () => { try { chrome.kill('SIGKILL'); } catch {} try { rmSync(profile, { recursive: true, force: true }); } catch {} };
if (!wsUrl) { cleanup(); console.log('NO-BROWSER: Chrome started but exposed no DevTools port. Render checks were NOT run.'); process.exit(2); }

const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 0; const pending = new Map(); const listeners = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
  else if (m.method) listeners.forEach((l) => l(m));
};
let session = null;
const send = (method, params = {}) => new Promise((res, rej) => { const id = ++nextId; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, sessionId: session || undefined })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
({ sessionId: session } = await send('Target.attachToTarget', { targetId, flatten: true }));
const consoleErrors = []; const netErrors = [];
listeners.push((m) => {
  if (m.method === 'Runtime.exceptionThrown') consoleErrors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0] || m.params.exceptionDetails.text);
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') consoleErrors.push(m.params.args.map((a) => a.value ?? a.description ?? '').join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') (m.params.entry.source === 'network' ? netErrors : consoleErrors).push(m.params.entry.text + (m.params.entry.url ? ' ' + m.params.entry.url : ''));
});
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
const evaluate = async (expr) => {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('page eval failed: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
};
const shot = async (name, clip) => {
  const p = { format: 'png', captureBeyondViewport: !!clip };
  if (clip) p.clip = { ...clip, scale: 1 };
  const { data } = await send('Page.captureScreenshot', p);
  writeFileSync(join(out, name), Buffer.from(data, 'base64')); return name;
};
async function load(width, height, scheme = 'light') {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 500 });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
  const loaded = new Promise((r) => { const l = (m) => { if (m.method === 'Page.loadEventFired') { listeners.splice(listeners.indexOf(l), 1); r(); } }; listeners.push(l); });
  await send('Page.navigate', { url: pathToFileURL(lesson).href });
  await Promise.race([loaded, sleep(15000)]);
  await evaluate('document.fonts ? document.fonts.ready.then(() => true) : true');
  await sleep(900);
  // Smooth scrolling would move handles after the check has measured them; the check scrolls instantly.
  await evaluate("document.documentElement.style.scrollBehavior = 'auto'; true");
  await evaluate(HELPERS);
}

// Page-side helpers. Keep them free of lesson assumptions beyond the template's conventions.
const HELPERS = String.raw`
window.__gu = {
  hash(s) { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return x >>> 0; },
  snap(el) { let s = el.outerHTML; el.querySelectorAll('canvas').forEach((c) => { try { s += c.toDataURL(); } catch (e) {} });
    el.querySelectorAll('input,output').forEach((i) => { s += '|' + i.value; }); return this.hash(s); },
  figs() { return [...document.querySelectorAll('figure')]; },
  controlsOf(fig) { return [...fig.querySelectorAll('button, input[type=range], input[type=checkbox], input[type=radio], select, [data-drag], [data-panel]')]; },
  label(el) { return (el.getAttribute('aria-label') || el.textContent || el.id || el.dataset.panel || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40); },
  box(el) { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height }; },
  measure() {
    const vw = document.documentElement.clientWidth, res = { overflowX: document.documentElement.scrollWidth - vw, small: [], overlaps: [], clipped: [], katexErrors: document.querySelectorAll('.katex-error').length,
      rawMath: 0, sticking: [], controlsOutside: 0 };
    const texts = [...document.querySelectorAll('svg text')];
    for (const t of texts) {
      const r = t.getBoundingClientRect(); if (!r.width || !r.height || !t.textContent.trim()) continue;
      const ctm = t.getScreenCTM(); if (!ctm) continue;
      const px = parseFloat(getComputedStyle(t).fontSize) * Math.hypot(ctm.c, ctm.d);
      const fig = this.figs().indexOf(t.closest('figure')) + 1;
      if (px < 11.95) res.small.push({ fig, px: +px.toFixed(1), text: t.textContent.trim().slice(0, 30) });
      const svg = t.ownerSVGElement.getBoundingClientRect();
      if (r.left < svg.left - 2 || r.right > svg.right + 2 || r.top < svg.top - 2 || r.bottom > svg.bottom + 2) res.clipped.push({ fig, text: t.textContent.trim().slice(0, 30) });
    }
    document.querySelectorAll('svg').forEach((svg) => {
      const ts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && getComputedStyle(t).visibility !== 'hidden' && getComputedStyle(t).display !== 'none' && +getComputedStyle(t).opacity > 0.05)
        .map((t) => ({ t, r: t.getBoundingClientRect() })).filter((o) => o.r.width && o.r.height);
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const a = ts[i].r, b = ts[j].r;
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 0 && h > 0 && w * h > 0.25 * Math.min(a.width * a.height, b.width * b.height) && !ts[i].t.contains(ts[j].t) && !ts[j].t.contains(ts[i].t))
          res.overlaps.push({ fig: this.figs().indexOf(svg.closest('figure')) + 1, a: ts[i].t.textContent.trim().slice(0, 24), b: ts[j].t.textContent.trim().slice(0, 24) });
      }
    });
    const scrollers = (el) => { for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
    document.querySelectorAll('main *, header *').forEach((el) => { const r = el.getBoundingClientRect(); if (r.width && r.right > vw + 1 && !scrollers(el) && !el.closest('svg') && !el.closest('.katex-mathml')) res.sticking.push(el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '')); });
    res.sticking = [...new Set(res.sticking)].slice(0, 8);
    if (window.katex) { const w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) if (/\\\(|\\\[/.test(n.nodeValue) && !n.parentElement.closest('pre,code,script')) res.rawMath++; }
    document.querySelectorAll('button, input[type=range]').forEach((c) => { if (!c.closest('figure')) res.controlsOutside++; });
    res.figures = this.figs().map((f, i) => ({ i: i + 1, id: f.id, link: f.dataset.link || null, caption: (f.querySelector('figcaption')?.textContent || '').trim().slice(0, 90), box: this.box(f) }));
    return res;
  },
};
true;`;

try {
  // ---------- desktop pass ----------
  await load(1280, 900);
  const m = await evaluate('__gu.measure()');
  const sheet = [];
  sheet.push({ label: 'first screen 1280', file: await shot('first-screen.png') });
  if (m.overflowX > 1) FAIL('overflow', `page scrolls sideways by ${m.overflowX}px at 1280px`);
  if (m.sticking.length) WARN('overflow', `elements stick out past the viewport at 1280px: ${m.sticking.join(', ')}`);
  for (const s of m.small) FAIL('svg-text-size', `fig ${s.fig}: "${s.text}" renders at ${s.px}px (under 12px) at 1280px`);
  for (const c of m.clipped) FAIL('svg-clipped', `fig ${c.fig}: label "${c.text}" extends outside its SVG and is cut off`);
  for (const o of m.overlaps) FAIL('svg-overlap', `fig ${o.fig}: labels "${o.a}" and "${o.b}" overlap`);
  if (m.katexErrors) FAIL('katex', `${m.katexErrors} KaTeX expressions failed to render (.katex-error)`);
  if (m.rawMath) WARN('katex', `${m.rawMath} text nodes still show raw \\( or \\[ after KaTeX loaded`);
  if (m.controlsOutside) WARN('controls', `${m.controlsOutside} buttons/sliders sit outside any <figure> and were not tested`);

  for (const f of m.figures) {
    if (f.box.width < 2 || f.box.height < 2) { FAIL('figure', `fig ${f.i} has no visible size`); continue; }
    sheet.push({ label: `fig ${f.i}: ${f.caption}`, file: await shot(`fig-${String(f.i).padStart(2, '0')}.png`, f.box) });
  }

  // ---------- interaction pass ----------
  const interactions = [];
  const nFigs = m.figures.length;
  for (let fi = 0; fi < nFigs; fi++) {
    const linkSel = `(() => { const f = __gu.figs()[${fi}], g = f.dataset.link; return g ? __gu.figs().map((x, i) => ({ x, i })).filter((o) => o.x !== f && o.x.dataset.link === g) : []; })()`;
    const listControls = () => evaluate(`__gu.controlsOf(__gu.figs()[${fi}]).map((c, k) => ({ k, tag: c.tagName.toLowerCase(), type: c.type || '', drag: c.hasAttribute('data-drag'), panel: c.hasAttribute('data-panel'), disabled: !!c.disabled, label: __gu.label(c) }))`);
    const exercise = async (c) => {
      const before = await evaluate(`({ self: __gu.snap(__gu.figs()[${fi}]), linked: ${linkSel}.map((o) => ({ i: o.i + 1, h: __gu.snap(o.x) })) })`);
      const el = `__gu.controlsOf(__gu.figs()[${fi}])[${c.k}]`;
      let kind = 'button';
      if (c.drag) {
        kind = 'drag';
        await evaluate(`${el}.scrollIntoView({ block: 'center', behavior: 'instant' }); true`); await sleep(60);
        const r = await evaluate(`(() => { const b = ${el}.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; })()`);
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x, y: r.y });
        await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', buttons: 1, clickCount: 1 });
        for (let s = 1; s <= 6; s++) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: r.x + 6 * s, y: r.y - 4 * s, button: 'left', buttons: 1 });
        await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x + 36, y: r.y - 24, button: 'left', buttons: 0, clickCount: 1 });
      } else if (c.tag === 'input' && c.type === 'range') {
        kind = 'slider';
        await evaluate(`(() => { const i = ${el}; const lo = +i.min || 0, hi = i.max === '' ? 100 : +i.max, v = +i.value; i.value = String(Math.abs(v - hi) > Math.abs(v - lo) ? hi : lo); i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
      } else if (c.tag === 'select') {
        kind = 'select';
        await evaluate(`(() => { const s = ${el}; s.selectedIndex = (s.selectedIndex + 1) % s.options.length; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
      } else {
        kind = c.panel ? 'node' : c.tag === 'input' ? c.type : 'button';
        await evaluate(`${el}.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window })); true`);
      }
      await sleep(250);
      const after = await evaluate(`({ self: __gu.snap(__gu.figs()[${fi}]), linked: ${linkSel}.map((o) => ({ i: o.i + 1, h: __gu.snap(o.x) })) })`);
      const linked = before.linked.map((b) => ({ fig: b.i, changed: after.linked.find((a) => a.i === b.i)?.h !== b.h }));
      return { fig: fi + 1, kind, label: c.label, changed: after.self !== before.self, linked };
    };
    const tested = new Set(), still = [];
    let shotAfter = false;
    // Two rounds: controls disabled at first (Back at step 1) are tested once others have moved the state.
    for (let round = 0; round < 2; round++) {
      for (const c of await listControls()) {
        const key = `${c.k}:${c.label}`;
        if (c.disabled || tested.has(key)) continue;
        tested.add(key);
        const rec = await exercise(c);
        interactions.push(rec);
        // Screenshot right after the first control that changes the figure, before any Back or reset undoes it.
        if (rec.changed && !shotAfter) {
          shotAfter = true;
          const box = await evaluate(`__gu.box(__gu.figs()[${fi}])`);
          sheet.push({ label: `fig ${fi + 1} after ${rec.kind} "${rec.label}"`, file: await shot(`fig-${String(fi + 1).padStart(2, '0')}-after.png`, box) });
        }
        if (!rec.changed) still.push({ key, rec });
      }
    }
    // A reset or "tidy" button does nothing at the default state. Retry each no-change control once, after the
    // others have moved the state; only a control that still changes nothing is dead.
    for (const { key, rec } of still) {
      const c = (await listControls()).find((x) => `${x.k}:${x.label}` === key && !x.disabled);
      if (c) { const again = await exercise(c); if (again.changed) { rec.changed = true; rec.label += ' (after other controls)'; rec.linked = again.linked; continue; } }
      FAIL('dead-control', `fig ${fi + 1}: ${rec.kind} "${rec.label}" changed nothing, even after the figure's other controls moved its state`);
    }
    const mine = interactions.filter((x) => x.fig === fi + 1);
    const link = m.figures[fi].link;
    if (link && mine.length) {
      const partners = [...new Set(mine.flatMap((x) => x.linked.map((l) => l.fig)))];
      for (const p of partners) {
        const moved = mine.filter((x) => x.linked.some((l) => l.fig === p && l.changed));
        if (!moved.length) FAIL('linked-views', `fig ${fi + 1} (data-link="${link}"): no control updates linked fig ${p}`);
        else interactions.push({ fig: fi + 1, kind: 'link-summary', label: `${moved.length}/${mine.length} controls update fig ${p}`, changed: true, linked: [] });
      }
    }
    // A stepper's most informative picture is its last step: press Next until it is disabled, then capture.
    const steps = await evaluate(`(async () => { const n = __gu.figs()[${fi}].querySelector('[data-next]'); if (!n) return 0; let k = 0; while (!n.disabled && k < 80) { n.click(); k++; await new Promise((r) => setTimeout(r, 30)); } return k; })()`);
    if (steps > 0) {
      await sleep(200);
      const box = await evaluate(`__gu.box(__gu.figs()[${fi}])`);
      sheet.push({ label: `fig ${fi + 1} at its last step (Next ×${steps})`, file: await shot(`fig-${String(fi + 1).padStart(2, '0')}-end.png`, box) });
    }
  }
  if (consoleErrors.length) for (const e of [...new Set(consoleErrors)].slice(0, 10)) FAIL('console', `console error: ${e.slice(0, 200)}`);
  for (const e of [...new Set(netErrors)].slice(0, 5)) WARN('network', `resource failed: ${e.slice(0, 200)} (the page must stay readable without it)`);

  // ---------- phone pass ----------
  await load(390, 844);
  const p = await evaluate('__gu.measure()');
  sheet.splice(1, 0, { label: 'first screen 390 (phone)', file: await shot('first-screen-phone.png') });
  if (p.overflowX > 1) FAIL('overflow', `page scrolls sideways by ${p.overflowX}px at 390px phone width`);
  if (p.small.length) WARN('svg-text-size', `${p.small.length} SVG labels render under 12px at 390px phone width (smallest ${Math.min(...p.small.map((s) => s.px))}px)`);

  // ---------- dark pass: every figure must stay legible in dark mode ----------
  await load(1280, 900, 'dark');
  const dsheet = [{ label: 'first screen 1280 dark', file: await shot('first-screen-dark.png') }];
  const dfigs = await evaluate('__gu.figs().map((f, i) => ({ i: i + 1, box: __gu.box(f) }))');
  for (const f of dfigs) if (f.box.width > 2 && f.box.height > 2) dsheet.push({ label: `fig ${f.i} dark`, file: await shot(`fig-${String(f.i).padStart(2, '0')}-dark.png`, f.box) });

  // ---------- contact sheets ----------
  const makeSheet = async (cellsList, name) => {
  const cells = cellsList.map((s, k) => `<div class="c"><img src="${pathToFileURL(join(out, s.file)).href}"><p>${k + 1}. ${s.label.replace(/</g, '&lt;')}</p></div>`).join('');
  writeFileSync(join(out, name + '.html'), `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:12px;background:#fff;font:13px/1.3 sans-serif;display:grid;grid-template-columns:repeat(3,420px);gap:12px}.c{border:1px solid #ccc;padding:6px}img{width:100%;max-height:520px;object-fit:contain;object-position:top;background:#f4f4f4}p{margin:4px 0 0}</style>${cells}`);
  await send('Emulation.setDeviceMetricsOverride', { width: 1320, height: 900, deviceScaleFactor: 1, mobile: false });
  const loaded = new Promise((r) => { const l = (mm) => { if (mm.method === 'Page.loadEventFired') { listeners.splice(listeners.indexOf(l), 1); r(); } }; listeners.push(l); });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await send('Page.navigate', { url: pathToFileURL(join(out, name + '.html')).href });
  await Promise.race([loaded, sleep(10000)]); await sleep(300);
  const h = await evaluate('document.documentElement.scrollHeight');
  await shot(name + '.png', { x: 0, y: 0, width: 1320, height: Math.min(h, 16000) });
  };
  await makeSheet(sheet, 'contact-sheet');
  await makeSheet(dsheet, 'contact-sheet-dark');

  writeFileSync(join(out, 'report.json'), JSON.stringify({ lesson, findings, figures: m.figures, interactions, phone: { overflowX: p.overflowX, smallText: p.small.length } }, null, 2));
  for (const f of findings) console.log(`${f.level} [${f.rule}] ${f.msg}`);
  for (const x of interactions) console.log(`  fig ${x.fig} ${x.kind} "${x.label}": ${x.changed ? 'changes' : 'NO CHANGE'}${x.linked.length ? ' · linked ' + x.linked.map((l) => `fig ${l.fig} ${l.changed ? 'follows' : 'does not follow'}`).join(', ') : ''}`);
  const nf = findings.filter((f) => f.level === 'FAIL').length;
  console.log(`${nf ? 'FAIL' : 'PASS'} render ${basename(lesson)}: ${nf} fail, ${findings.length - nf} warn · ${m.figures.length} figures · ${interactions.filter((x) => x.kind !== 'link-summary').length} controls exercised · look at ${join(out, 'contact-sheet.png')} and contact-sheet-dark.png`);
  ws.close(); cleanup();
  process.exit(nf ? 1 : 0);
} catch (e) {
  console.log('ERROR render check crashed: ' + e.message);
  try { ws.close(); } catch {}
  cleanup(); process.exit(1);
}
