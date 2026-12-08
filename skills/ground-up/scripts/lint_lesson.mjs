#!/usr/bin/env node
// lint_lesson.mjs: structural checks for a /ground-up lesson. Node only, no packages.
// Usage: node lint_lesson.mjs <lesson.html> [--quiet]
// Prints one line per finding (FAIL or WARN), then a summary. Exit 1 if any FAIL, 2 on usage error.
//
// It checks structure. It cannot tell whether the lesson is true or whether it teaches.

import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
const quiet = args.includes('--quiet');
if (!file) { console.error('usage: node lint_lesson.mjs <lesson.html> [--quiet]'); process.exit(2); }
const src = readFileSync(file, 'utf8');

const findings = [];
const lineOf = (pos) => src.slice(0, pos).split('\n').length;
const fail = (rule, msg, pos) => findings.push({ level: 'FAIL', rule, msg, line: pos == null ? null : lineOf(pos) });
const warn = (rule, msg, pos) => findings.push({ level: 'WARN', rule, msg, line: pos == null ? null : lineOf(pos) });
const snip = (s, at, len = 60) => s.slice(Math.max(0, at - 25), at + len).replace(/\s+/g, ' ').trim();

// ---------- tokenizer ----------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'param']);
const OPTIONAL_END = new Set(['p', 'li', 'dt', 'dd', 'tr', 'td', 'th', 'thead', 'tbody', 'tfoot', 'option', 'optgroup', 'colgroup', 'rt', 'rp', 'html', 'head', 'body']);
const CLOSES_P = new Set(['address', 'article', 'aside', 'blockquote', 'details', 'div', 'dl', 'fieldset', 'figcaption', 'figure', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'hr', 'main', 'nav', 'ol', 'p', 'pre', 'section', 'table', 'ul']);
const SIBLING_CLOSE = { li: ['li'], dt: ['dt', 'dd'], dd: ['dt', 'dd'], tr: ['tr', 'td', 'th'], td: ['td', 'th'], th: ['td', 'th'], option: ['option'] };

function parseAttrs(s) {
  const out = {};
  for (const m of s.matchAll(/([^\s=\/"'>]+)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    out[m[1].toLowerCase()] = m[3] ?? m[4] ?? m[5] ?? '';
  }
  return out;
}
function tokenize(s) {
  const toks = []; let i = 0; const n = s.length; const lower = s.toLowerCase();
  while (i < n) {
    if (s.startsWith('<!--', i)) {
      const j = s.indexOf('-->', i + 4); const end = j < 0 ? n : j + 3;
      toks.push({ type: 'comment', start: i, end, text: s.slice(i + 4, j < 0 ? n : j) }); i = end; continue;
    }
    if (s[i] === '<' && (s[i + 1] === '!' || s[i + 1] === '?')) {
      const j = s.indexOf('>', i); toks.push({ type: 'decl', start: i, end: j + 1 }); i = j < 0 ? n : j + 1; continue;
    }
    if (s[i] === '<' && /[a-zA-Z\/]/.test(s[i + 1] || '')) {
      let j = i + 1, q = null;
      while (j < n) { const c = s[j]; if (q) { if (c === q) q = null; } else if (c === '"' || c === "'") q = c; else if (c === '>') break; j++; }
      const raw = s.slice(i, j + 1);
      const m = raw.match(/^<\s*(\/)?\s*([a-zA-Z][\w:.-]*)([\s\S]*?)(\/)?\s*>$/);
      if (!m) { toks.push({ type: 'text', start: i, end: i + 1, text: '<' }); i++; continue; }
      const tok = { type: m[1] ? 'close' : 'open', name: m[2].toLowerCase(), attrs: parseAttrs(m[3] || ''), selfClose: !!m[4], start: i, end: j + 1 };
      toks.push(tok); i = j + 1;
      if (tok.type === 'open' && (tok.name === 'script' || tok.name === 'style')) {
        const c = lower.indexOf('</' + tok.name, i); const end = c < 0 ? n : c;
        toks.push({ type: 'raw', name: tok.name, start: i, end, text: s.slice(i, end), attrs: tok.attrs }); i = end;
      }
      continue;
    }
    let j = s.indexOf('<', i + 1); if (j < 0) j = n;
    toks.push({ type: 'text', start: i, end: j, text: s.slice(i, j) }); i = j;
  }
  return toks;
}
const decode = (t) => t.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', minus: '−', times: '×', middot: '·', hellip: '…', mdash: '—', ndash: '–', rarr: '→', larr: '←' }[e.toLowerCase()] ?? m;
});
const words = (t) => t.trim().split(/\s+/).filter(Boolean).length;

// ---------- walk ----------
const toks = tokenize(src);
const stack = [];
let full = '';           // all visible text (for skipped-step words)
let body = '';           // visible text outside header/nav/glossary (for first-use checks)
let masked = '';         // body with code blanked out (same positions)
const dfns = [];
const defSites = [];
const spineLabels = [];
let hero = null;
const PROSE_TAGS = new Set(['p', 'li', 'dd', 'figcaption', 'blockquote', 'summary', 'h2', 'h3']);
const prose = [];
const ids = new Set();
const sections = [];
let predicts = 0, teachbacks = 0;
const linkGroups = {};
const scriptsInBody = [];
const styles = [];
const hasAncestor = (pred) => stack.some(pred);
const nearest = (name) => { for (let k = stack.length - 1; k >= 0; k--) if (stack[k].name === name) return stack[k]; return null; };

function closeEntry(e, pos) {
  const parent = stack[stack.length - 1];
  if (parent) {
    parent.text += e.text; e.classes.forEach((c) => parent.classes.add(c)); e.tags.forEach((t) => parent.tags.add(t));
    e.attrNames.forEach((a) => parent.attrNames.add(a));
  }
  const a = e.attrs;
  if (e.name === 'figcaption') { const f = nearest('figure'); if (f) f.caption = (f.caption || '') + e.text; }
  if (e.name === 'h2') { const sct = stack.slice().reverse().find((x) => x.attrs['data-spine'] !== undefined); if (sct && sct.h2 == null) sct.h2 = e.text; }
  if (e.name === 'figure') {
    if (!e.tags.has('figcaption')) fail('figcaption', 'figure has no <figcaption>', e.start);
    else if (words(e.caption || '') <= 8) fail('figcaption', `caption has ${words(e.caption || '')} words, needs more than 8 and must state the takeaway: "${(e.caption || '').trim().slice(0, 70)}"`, e.start);
    if (a['data-link'] !== undefined) (linkGroups[a['data-link']] ||= []).push(e.start);
    const interactive = ['button', 'input', 'select'].some((t) => e.tags.has(t)) || e.attrNames.has('data-drag') || e.attrNames.has('data-panel');
    if (interactive && !e.classes.has('try')) warn('try-this', 'interactive figure has no .try list ("Try this": an action, then what to notice)', e.start);
  }
  // Paragraph rhythm: one idea per paragraph. The owner preferred the airy no-skill page over a dense skill page.
  if (e.name === 'p' && !hasAncestor((x) => ['figure', 'table', 'details', 'header', 'aside'].includes(x.name))) {
    const w = words(e.text);
    if (w > 120) warn('dense-paragraph', `paragraph of ${w} words: split it so each paragraph carries one idea (about 40–90 words)`, e.start);
  }
  // Prose blocks for the plain-English checks: the innermost text block, outside code, maths cards, nav and SVG.
  if (PROSE_TAGS.has(e.name) && !e.hasBlockChild && !hasAncestor((x) => ['pre', 'code', 'svg', 'nav', 'script', 'style'].includes(x.name) || (x.attrs.class || '').split(/\s+/).includes('eq') || x.attrs.id === 'glossary')) {
    prose.push({ tag: e.name, text: e.text.replace(/\s+/g, ' ').trim(), start: e.start });
  }
  if (PROSE_TAGS.has(e.name)) for (const x of stack) x.hasBlockChild = true;
  if (e.name === 'header' && e.classes.has('hero')) hero = { fig: e.classes.has('hero-fig'), toc: e.tags.has('nav') };
  if (a['data-spine'] !== undefined) {
    sections.push({ spine: a['data-spine'], id: a.id, start: e.start, ok: e.tags.has('figure') || e.attrNames.has('data-worked'), h2: e.h2 || '', classes: e.classes, tags: e.tags, text: e.text });
  }
  if (a['data-predict'] !== undefined) { predicts++; if (!e.tags.has('details')) fail('predict', 'prediction check has no <details> hiding the answer', e.start); }
  if (a['data-teachback'] !== undefined) { teachbacks++; if (!e.tags.has('details')) fail('teach-back', 'teach-back question has no <details> model answer', e.start); }
  if (a['data-formula'] !== undefined) {
    if (!e.classes.has('symbols')) fail('formula-symbols', 'formula slot has no .symbols table naming every symbol', e.start);
    if (!e.classes.has('substitution')) fail('formula-substitution', 'formula slot has no .substitution with the running example', e.start);
  }
  if (a['data-analogy'] !== undefined && !e.classes.has('breaks')) fail('analogy-breaks', 'analogy has no .breaks saying where it stops being true', e.start);
  // Definition sites for notation: a .symbols table, or a <dfn> (its text plus its data-def).
  const ownClasses = (a.class || '').split(/\s+/);
  if (ownClasses.includes('symbols')) defSites.push({ pos: e.bodyPos, text: e.text });
  if (ownClasses.includes('spine-label')) spineLabels.push({ text: e.text.trim(), start: e.start });
  if (e.name === 'dfn') {
    const term = e.text.replace(/\s+/g, ' ').trim();
    const def = a['data-def'];
    defSites.push({ pos: e.bodyPos, text: term + ' ' + (def || '') });
    if (def === undefined || words(def) < 4) fail('dfn-def', `<dfn>${term}</dfn> needs data-def with a one-sentence plain definition`, e.start);
    dfns.push({ term, pos: e.bodyPos, start: e.start });
  }
}

for (const t of toks) {
  if (t.type === 'open') {
    const name = t.name;
    if (t.attrs.id) ids.add(t.attrs.id);
    if (name === 'p' || CLOSES_P.has(name)) {
      const top = stack[stack.length - 1];
      if (top && top.name === 'p' && CLOSES_P.has(name)) closeEntry(stack.pop(), t.start);
    }
    if (SIBLING_CLOSE[name]) {
      const top = stack[stack.length - 1];
      if (top && SIBLING_CLOSE[name].includes(top.name)) closeEntry(stack.pop(), t.start);
    }
    const entry = { name, attrs: t.attrs, start: t.start, text: '', classes: new Set((t.attrs.class || '').split(/\s+/).filter(Boolean)), tags: new Set([name]), attrNames: new Set(Object.keys(t.attrs)), bodyPos: body.length };
    // svg font sizes
    if (name === 'svg' || hasAncestor((x) => x.name === 'svg')) {
      const fs = t.attrs['font-size'] ?? ((t.attrs.style || '').match(/font-size\s*:\s*([\d.]+)/) || [])[1];
      if (fs !== undefined && parseFloat(fs) < 12) fail('svg-text-size', `SVG <${name}> font-size ${fs} is under 12px`, t.start);
    }
    // external requests from markup
    const res = { script: 'src', img: 'src', iframe: 'src', video: 'src', audio: 'src', source: 'src', track: 'src', embed: 'src', object: 'data', input: 'src' }[name];
    const checkUrl = (u, what) => {
      if (!u || u.startsWith('data:') || u.startsWith('#') || u.startsWith('blob:') || u.startsWith('javascript:')) return;
      if (/^https:\/\/(cdn\.jsdelivr\.net\/npm\/katex@|cdnjs\.cloudflare\.com\/ajax\/libs\/KaTeX\/)/.test(u)) return;
      if (/^(https?:)?\/\//.test(u)) fail('external', `${what} loads ${u}: only the KaTeX CDN is allowed`, t.start);
      else fail('single-file', `${what} references a local file ${u}: the lesson must be one self-contained file`, t.start);
    };
    if (res && t.attrs[res] !== undefined) checkUrl(t.attrs[res], `<${name} ${res}>`);
    if (t.attrs.srcset) checkUrl(t.attrs.srcset.split(/\s+/)[0], `<${name} srcset>`);
    if (t.attrs.poster) checkUrl(t.attrs.poster, `<${name} poster>`);
    if (name === 'link' && /stylesheet|preload|icon|modulepreload|prefetch|manifest/i.test(t.attrs.rel || '')) checkUrl(t.attrs.href, '<link href>');
    if (t.attrs.style && /url\(\s*['"]?(?!data:|#)/.test(t.attrs.style)) fail('external', 'inline style uses url() for a non-data resource', t.start);
    // placeholders left in attributes
    for (const [k, v] of Object.entries(t.attrs)) if (/\[\[[^\]]*\]\]/.test(v)) fail('placeholder', `template placeholder left in ${k}="${v.slice(0, 50)}"`, t.start);
    if (VOID.has(name) || t.selfClose) { closeEntry(entry, t.start); continue; }
    stack.push(entry);
    continue;
  }
  if (t.type === 'close') {
    const name = t.name;
    if (VOID.has(name)) continue;
    const top = stack[stack.length - 1];
    if (top && top.name === name) { closeEntry(stack.pop(), t.start); continue; }
    const idx = stack.map((x) => x.name).lastIndexOf(name);
    if (idx < 0) { if (name !== 'p') fail('markup', `stray </${name}> with no matching open tag`, t.start); else fail('markup', 'stray </p>', t.start); continue; }
    while (stack.length - 1 > idx) {
      const e = stack.pop();
      if (!OPTIONAL_END.has(e.name)) fail('markup', `<${e.name}> opened at line ${lineOf(e.start)} is never closed before </${name}>`, e.start);
      closeEntry(e, t.start);
    }
    closeEntry(stack.pop(), t.start);
    continue;
  }
  if (t.type === 'raw') {
    if (t.name === 'style') styles.push(t);
    if (t.name === 'script' && !hasAncestor((x) => x.name === 'head')) scriptsInBody.push(t);
    if (t.name === 'script' && !hasAncestor((x) => x.name === 'head')) {
      // prose strings in figure scripts (step text, readouts) count as visible text at the script's position
      const prose = [...t.text.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*?)\1/g)].map((m) => m[2]).filter((x) => words(x.replace(/<[^>]+>|\$\{[^}]*\}/g, ' ')) >= 3);
      if (prose.length) {
        const txt = ' ' + prose.map((x) => decode(x.replace(/<[^>]+>/g, ' ').replace(/\$\{[^}]*\}/g, ' '))).join(' ') + ' ';
        full += txt; body += txt; masked += txt;
        for (const e of stack) e.text += '';
      }
    }
    continue;
  }
  if (t.type === 'text') {
    if (hasAncestor((x) => ['head', 'title', 'desc', 'template'].includes(x.name))) continue;
    const txt = decode(t.text);
    if (stack.length) stack[stack.length - 1].text += txt;
    full += ' ' + txt;
    const exempt = hasAncestor((x) => x.name === 'header' || x.name === 'nav' || x.attrs.id === 'glossary');
    if (!exempt) {
      body += ' ' + txt;
      // masked: same positions as body, code blanked, so notation checks ignore console.log( and friends
      masked += ' ' + (hasAncestor((x) => x.name === 'pre' || x.name === 'code') ? txt.replace(/[^\n]/g, ' ') : txt);
    }
    // placeholders in visible text (code excluded: nested lists are legitimate there)
    if (!hasAncestor((x) => x.name === 'pre' || x.name === 'code') && /\[\[[^\]]+\]\]/.test(txt)) fail('placeholder', `template placeholder left in text: "${snip(txt, txt.indexOf('[['))}"`, t.start);
    // analogy outside an analogy slot
    if (!hasAncestor((x) => x.attrs['data-analogy'] !== undefined) && !hasAncestor((x) => x.name === 'pre' || x.name === 'code')) {
      const m = txt.match(/\b(think of (it|this|them|a|an|the) |imagine (that|a|an|you|the) |(is|are|works) (just )?like (a|an|the) |analogy\b)/i);
      if (m) warn('analogy-slot', `possible analogy outside a data-analogy block (its breaking point is required): "${snip(txt, m.index)}"`, t.start);
    }
  }
}
while (stack.length) { const e = stack.pop(); if (!OPTIONAL_END.has(e.name)) fail('markup', `<${e.name}> opened at line ${lineOf(e.start)} is never closed`, e.start); closeEntry(e, src.length); }

// ---------- document-level checks ----------
// title placeholder
const title = (src.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
if (!title.trim() || /\[\[/.test(title)) fail('placeholder', 'the <title> is empty or still a placeholder');

// skipped-step words
const BANNED = /\b(simply|obviously|clearly|it turns out|just|magic(?:al|ally)?|under the hood|as you know|it can be shown)\b/gi;
for (const m of full.matchAll(BANNED)) fail('skipped-step', `"${m[0]}" marks a skipped step; write the step instead: "…${snip(full, m.index)}…"`);

// dfn: first occurrence, duplicates
const seen = new Map();
for (const d of dfns) {
  const key = d.term.toLowerCase();
  if (seen.has(key)) { fail('dfn-duplicate', `"${d.term}" is defined twice (lines ${lineOf(seen.get(key))} and ${lineOf(d.start)}); define once`, d.start); continue; }
  seen.set(key, d.start);
  if (key.length < 3) continue; // single symbols are checked by review, not by text search
  const esc = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  const re = new RegExp(`(?<![\\w-])${esc}(?:s|es)?(?![\\w])`, 'i');
  const m = body.slice(0, d.pos).match(re);
  if (m) fail('dfn-first-use', `"${d.term}" is used before its <dfn> (line ${lineOf(d.start)}): "…${snip(body, m.index)}…"`, d.start);
}
if (dfns.length < 3) warn('dfn-count', `only ${dfns.length} <dfn> terms: a lesson for a beginner usually defines many more`);

// spine
const SPINE = ['puzzle', 'prerequisites', 'by-hand', 'break-fix', 'real-thing', 'simple-picture-lies', 'build-it', 'check-yourself', 'where-next'];
const OPTIONAL = new Set(['prerequisites']); // tools are taught just in time; a prerequisites part is optional
const order = sections.map((s) => s.spine);
for (const s of SPINE) if (!OPTIONAL.has(s) && !order.includes(s)) fail('spine', `missing spine section data-spine="${s}"`);
const known = order.filter((s) => SPINE.includes(s));
for (let k = 1; k < known.length; k++) if (SPINE.indexOf(known[k]) < SPINE.indexOf(known[k - 1])) { fail('spine', `spine out of order: "${known[k]}" after "${known[k - 1]}"`); break; }
for (const s of sections) {
  if (!SPINE.includes(s.spine)) warn('spine', `unknown data-spine="${s.spine}"`, s.start);
  if (!s.ok) fail('section-evidence', `section "${s.spine}"${s.id ? ' #' + s.id : ''} has neither a <figure> nor a data-worked example`, s.start);
}
// Part headings name the idea the part teaches; the role lives only in data-spine.
const ROLE_TITLE = /^\s*(?:\d+(?:\.\d+)?\s*·\s*)?(?:the puzzle|what you need first|the smallest version,? by hand|break it,? fix it|the real thing|where the simple picture lies|build it yourself)\s*$/i;
for (const s of sections) if (ROLE_TITLE.test(s.h2.trim())) fail('idea-title', `part heading "${s.h2.trim()}" names the role, not the idea; say what the part teaches ("Every perceptron is a line")`, s.start);
// Hero: the first screen carries the lesson's central picture and the route map.
if (!hero) fail('hero', 'no <header class="hero">: the page opens with kicker, title, subtitle, lead, meta, hero picture and route map');
else {
  if (!hero.fig) fail('hero', 'the hero has no .hero-fig: the first screen shows the lesson\'s central picture');
  if (!hero.toc) warn('hero', 'the hero has no <nav class="toc"> route map');
}
const teach = sections.filter((s) => ['puzzle', 'prerequisites', 'by-hand', 'break-fix', 'real-thing', 'simple-picture-lies'].includes(s.spine));
const keyed = teach.filter((s) => s.classes.has('key')).length;
if (teach.length && keyed < Math.ceil(teach.length / 2)) warn('key-idea', `${keyed} of ${teach.length} teaching parts end with a .key "Key idea" box; most should`);
const build = sections.find((s) => s.spine === 'build-it');
if (build && !build.classes.has('output')) fail('build-output', '"Build it yourself" has no <pre class="output"> with the program\'s real output', build.start);
const next = sections.find((s) => s.spine === 'where-next');
if (next && next.tags.has('figure')) {
  // The map replaces the list: prose outside the figure (sources excluded) stays short.
  const outside = next.text.replace(/Sources[\s\S]*$/i, '');
  const w = words(outside);
  if (w > 260) warn('where-next', `"Where next" has a map figure and ${w} words besides it; the map should carry the next topics, not repeat a list below it`, next.start);
}
const check = sections.find((s) => s.spine === 'check-yourself');
if (check && !check.classes.has('compression')) fail('compression', '"Check yourself" has no .compression paragraph', check.start);
if (check && !check.classes.has('misconceptions')) fail('misconceptions', '"Check yourself" has no .misconceptions list', check.start);

// interaction counts
if (predicts < 3) fail('predict', `${predicts} prediction checks (data-predict); need at least 3`);
if (teachbacks < 5) fail('teach-back', `${teachbacks} teach-back questions (data-teachback); need at least 5`);

// CSS: reduced motion, svg text size
const css = styles.map((s) => s.text).join('\n');
if (!/prefers-reduced-motion/.test(css)) fail('reduced-motion', 'no prefers-reduced-motion rule in CSS');
for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const sel = m[1], decl = m[2];
  const fs = decl.match(/font-size\s*:\s*([\d.]+)px/);
  if (fs && parseFloat(fs[1]) < 12 && /\bsvg\b|\btext\b|\btspan\b/.test(sel)) fail('svg-text-size', `CSS "${sel.trim()}" sets SVG text to ${fs[1]}px (under 12px)`);
}
if (/@import/.test(css)) fail('external', 'CSS @import loads an external stylesheet');
for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)/g)) if (!m[1].startsWith('data:') && !m[1].startsWith('#')) fail('external', `CSS url(${m[1]}) loads a resource`);

// scripts: network, ids, randomness, small fonts
for (const s of scriptsInBody) {
  const js = s.text.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:\\])\/\/[^\n]*/g, '$1 ');
  if (/\bfetch\s*\(|XMLHttpRequest|new\s+WebSocket|new\s+EventSource|\bimport\s*\(|sendBeacon/.test(js)) fail('external', 'script makes a network request', s.start);
  if (s.attrs.src !== undefined) continue;
  for (const m of js.matchAll(/getElementById\(\s*['"]([\w:.-]+)['"]\s*\)/g)) if (!ids.has(m[1])) fail('missing-id', `getElementById('${m[1]}') has no element with that id`, s.start);
  for (const m of js.matchAll(/querySelector(?:All)?\(\s*['"]#([\w-]+)['"]\s*\)/g)) if (!ids.has(m[1])) fail('missing-id', `querySelector('#${m[1]}') has no element with that id`, s.start);
  if (/Math\.random\s*\(/.test(js)) warn('nondeterministic', 'Math.random() on the page: numbers must match truth.json; use a fixed seed or fixed data', s.start);
  for (const m of js.matchAll(/font-?size['"]?\s*[,:=]\s*['"]?([\d.]+)/gi)) if (parseFloat(m[1]) < 12) fail('svg-text-size', `script sets font-size ${m[1]} (under 12px)`, s.start);
}

// placeholders and stubs in visible text (code blocks: the template's own placeholders only)
for (const p of ['[[pseudocode]]', '[[program]]', '[[exact output from running it]]', '[[x]]', '[[equation]]']) if (src.includes(p)) fail('placeholder', `template placeholder ${p} left in the page`, src.indexOf(p));
const stub = full.match(/\b(TODO|FIXME|lorem ipsum)\b/i);
if (stub) fail('placeholder', `stub text left in the page: "${snip(full, stub.index)}"`);

// linked views
for (const [g, list] of Object.entries(linkGroups)) if (list.length < 2) warn('data-link', `data-link="${g}" is on only one figure; linked views need two or more`, list[0]);

// notation: operators a beginner cannot read must be defined (symbols table, dfn, or the dfn's sentence)
// before or right after their first use. Round 1 lessons used log, e, ᵀ, ⁻¹, min, mod undefined in later sections.
const NOTATION = [
  ['log', /\\log\b|\\ln\b|\blog\s*\(|\bln\s*\(|\blog[₂₁₀_]/],
  ['the exponential e^x', /\\exp\b|\be\^\{|\be\^[-−(]|\bexp\s*\(|\be⁻/],
  ['∇ (gradient)', /\\nabla|∇/],
  ['transpose ᵀ', /\^\{?\\top\}?|\^\{?\\mathsf\{T\}\}?|\^\{T\}|ᵀ/],
  ['inverse ⁻¹', /\^\{-1\}|⁻¹/],
  ['min / max / argmin', /\\(?:arg)?(?:min|max)\b|\\operatorname\{arg\s*(?:min|max)\}|\bargmin\b|\bargmax\b|\b(?:min|max)[ᵢ_]|\b(?:min|max)\s*\(/],
  ['Σ (sum)', /\\sum\b|Σ|∑/],
  ['∏ (product)', /\\prod\b|∏/],
  ['∂ (partial derivative)', /\\partial|∂/],
  ['cos / sin', /\\(?:cos|sin|tan)\b|\b(?:cos|sin|tan)\s*[θφ(\\]/],
  ['∈ (is in)', /\\in\b|∈/],
  ['ℝ (real numbers)', /\\mathbb\{R\}|ℝ/],
  ['‖·‖ (norm)', /\\lVert|\\\||‖/],
  ['𝔼 (expected value)', /\\mathbb\{E\}|𝔼/],
  ['mod', /\bmod\b|\\bmod|\\pmod/],
  ['big-O', /\\mathcal\{O\}|\bO\((?:n|N|1|k|m|log)/],
];
for (const [name, re] of NOTATION) {
  const m = masked.match(re);
  if (!m) continue;
  const ok = defSites.some((d) => re.test(d.text) && d.pos <= m.index + 2500);
  if (!ok) fail('notation', `${name} is used ("…${snip(body, m.index)}…") but never defined in a <dfn data-def> or a .symbols table before or right after its first use`);
}

// numbering: the runtime numbers parts and figures and fills <a data-ref="id"></a>, so hand-typed numbers can drift
if (spineLabels.length) warn('numbering', `${spineLabels.length} .spine-label headings: parts are numbered by the runtime ("Part 03"); remove them`);
const refs = [...masked.matchAll(/\b(?:Figure|Fig\.|Part|[Ss]ection)\s+\d+(?:\.\d+)?\b/g)];
if (refs.length) warn('numbering', `${refs.length} hand-typed references like "${refs[0][0]}" ("…${snip(body, refs[0].index)}…"); write <a data-ref="id"></a> so the number is filled in`);

// ---------- plain English ----------
// Calibrated on the perceptron pages: the no-skill page the owner called "damn good" averages 13 words a sentence
// with 6% over 25 words; the round-3 skill page averaged 17.5 with 19% over 25, and three times the bracketed asides.
const SENT_SPLIT = /(?<=[.?!])["”’)]?\s+(?=["“‘(]?[A-Z0-9])/;
const ABBR = /\b(e\.g|i\.e|etc|vs|cf|Dr|Mr|Ms|Fig|approx|no)\./g;
const wordCount = (s) => s.split(/[\s ]+/).filter((w) => /[A-Za-z]{2,}|\d/.test(w) || /^(a|A|I)$/.test(w)).length;
const sentences = [];
let proseWords = 0;
for (const b of prose) {
  if (b.tag === 'h2' || b.tag === 'h3') continue;
  const t = b.text.replace(ABBR, (m) => m.replace('.', '·'));
  for (const s of t.split(SENT_SPLIT)) {
    const n = wordCount(s);
    if (n < 2) continue;
    sentences.push({ s: s.replace(/·/g, '.'), n, start: b.start });
    proseWords += n;
  }
}
const short = (s, len = 90) => (s.length > len ? s.slice(0, len) + '…' : s);
if (sentences.length >= 40) {
  const mean = proseWords / sentences.length;
  const over25 = sentences.filter((x) => x.n > 25).length / sentences.length;
  if (mean > 14 || over25 > 0.08) fail('sentence-length', `sentences average ${mean.toFixed(1)} words and ${(100 * over25).toFixed(0)}% run over 25 words; the limits are an average of 14 and 8% over 25. Split sentences so each says one thing (references/plain-english.md)`);
  // Over-correction: a page of very short sentences reads as choppy and fake, which tires the reader too.
  const tiny = sentences.filter((x) => x.n <= 5).length / sentences.length;
  if (mean < 9 || tiny > 0.25) warn('choppy', `sentences average ${mean.toFixed(1)} words and ${(100 * tiny).toFixed(0)}% have five words or fewer: join fragments into whole sentences; mix short and medium`);
  const long = sentences.filter((x) => x.n > 30);
  long.slice(0, 12).forEach((x) => warn('long-sentence', `${x.n} words: split it so each sentence says one thing: "${short(x.s)}"`, x.start));
  if (long.length > 12) warn('long-sentence', `and ${long.length - 12} more sentences over 30 words`);
}
// Asides in brackets make the reader hold two thoughts at once. Short glosses and coordinates are fine.
let asides = 0;
for (const b of prose) for (const m of b.text.matchAll(/\(([^()]*)\)/g)) if (wordCount(m[1]) >= 4 && /[A-Za-z]{3,}/.test(m[1])) asides++;
if (proseWords > 1500 && (1000 * asides) / proseWords > 6) fail('asides', `${asides} bracketed asides of four or more words (${((1000 * asides) / proseWords).toFixed(1)} per 1000 words; keep it under 6): give each one its own sentence, or cut it`);
let formulaSentences = 0;
for (const x of sentences) {
  if ((x.s.match(/;/g) || []).length >= 2) warn('semicolon-chain', `sentence joins three or more clauses with semicolons; write them as separate sentences: "${short(x.s)}"`, x.start);
  // A reader flagged formulas inside long sentences as the hardest sentences left after round 4.
  const ops = (x.s.match(/[=<>≤≥×÷±√²³∇Σ]|\s[−+]\s/g) || []).length;
  if ((x.s.match(/=/g) || []).length >= 3 || (ops >= 3 && x.n > 18)) formulaSentences++, warn('maths-in-prose', `sentence carries a formula plus more: put the formula in an .eq card or its own short sentence, and keep this sentence for what it means: "${short(x.s)}"`, x.start);
}
if (proseWords > 1500 && (1000 * formulaSentences) / proseWords > 1) fail('maths-in-prose', `${formulaSentences} sentences carry a formula plus more (${((1000 * formulaSentences) / proseWords).toFixed(1)} per 1000 words; keep it at 1 or under): each is listed as a warning; move the formula into an .eq card or its own short sentence`);
// The em dash is the most-cited sign of machine-written text, and it splices a second thought into a sentence.
for (const b of prose) {
  const m = b.text.match(/—| – /);
  if (m) fail('dash', `dash in prose: use a full stop or a comma (not a colon or brackets): "…${short(b.text.slice(Math.max(0, m.index - 40)), 80)}"`, b.start);
}
// "Not X, it's Y" states a claim by denying another one first; say the claim.
for (const x of sentences) {
  const m = x.s.match(/\bnot (?:just|only|merely)\b|\b(?:isn't|is not|aren't|are not|wasn't|was not)\b[^.;:]{1,50}?[,;:]\s*(?:it's|it is|they're|they are|but)\b/i);
  if (m) warn('not-x-but-y', `"not X, it's Y" pattern: state what it is, plainly: "${short(x.s)}"`, x.start);
  const r = x.s.match(/\brather than (?:merely|just|simply)\b/i);
  if (r) warn('not-x-but-y', `"rather than merely" pattern: state what it is, plainly: "${short(x.s)}"`, x.start);
  // Announcing importance or talking about the text: delete the announcement and nothing is lost.
  const a = x.s.match(/\bhere(?:'s|’s| is) (?:the (?:key|catch|thing|trick|twist|kicker|point|insight|big idea|first big idea)|why|what matters)\b|\bthis (?:is what|is why it) matters\b|\b(?:this|that|it) matters because\b|\bthe key (?:insight|point|takeaway|thing)\b|\b(?:crucially|importantly|notably)\b|\bin this (?:section|part|lesson),? we(?:'ll| will)\b|\blet(?:'s|’s) (?:dive|explore|unpack)\b/i);
  if (a) warn('announce', `"${a[0]}" announces instead of saying: delete it and start with the point: "${short(x.s)}"`, x.start);
  // A tacked-on "-ing" ending hides the consequence; say it with "so" or in its own sentence.
  const g = x.s.match(/, (?:ensuring|making|allowing|enabling|leaving|giving|causing|creating|letting|resulting in|forcing|keeping|turning)\b[^,.;]*[.?!]?$/i);
  if (g) warn('ing-ending', `sentence ends on a tacked-on "${g[0].slice(2).split(' ')[0]}" clause: say the consequence with "so", or in its own sentence: "${short(x.s)}"`, x.start);
}
// Stock words: each has a plain word that says the same thing.
const STOCK = [
  [/\bdelv(?:e|es|ed|ing)\b/i, 'look at'], [/\butili[sz](?:e|es|ed|ing|ation)\b/i, 'use'], [/\bleverag(?:e|es|ed|ing)\b/i, 'use'],
  [/\bfacilitat(?:e|es|ed|ing)\b/i, 'help, let'], [/\bseamless(?:ly)?\b/i, 'smooth, or cut it'], [/\btapestry\b/i, 'mix'],
  [/\btestament\b/i, 'sign, proof'], [/\bmyriad\b/i, 'many'], [/\bplethora\b/i, 'many'], [/\bembark(?:s|ed|ing)?\b/i, 'start'],
  [/\bunleash(?:es|ed|ing)?\b/i, 'let, start'], [/\bempower(?:s|ed|ing)?\b/i, 'let'], [/\bharness(?:ed|ing)\b|\bto harness\b/i, 'use'],
  [/\bshowcas(?:e|es|ed|ing)\b/i, 'show'], [/\bunderscor(?:ed|ing)\b|\bunderscores (?:the|that|how|why|a|an)\b/i, 'show'],
  [/\bfoster(?:s|ed|ing)?\b/i, 'help, build'], [/\bholistic(?:ally)?\b/i, 'whole'], [/\bmultifaceted\b/i, 'has many parts'],
  [/\bpivotal\b/i, 'key, central'], [/\bintricate\b/i, 'detailed'], [/\bit(?:'s| is) worth noting\b/i, 'cut it, say the thing'],
  [/\bin essence\b/i, 'cut it'], [/\bat its (?:core|heart)\b/i, 'cut it'], [/\bload-bearing\b/i, 'important, needed'],
  [/\bcommenc(?:e|es|ed|ing)\b/i, 'start'], [/\bascertain(?:s|ed|ing)?\b/i, 'find out'], [/\bendeavou?r\b/i, 'try'],
  [/\bprior to\b/i, 'before'], [/\bin order to\b/i, 'to'], [/\bsubsequently\b/i, 'then, later'], [/\bnumerous\b/i, 'many'],
];
for (const b of prose) for (const [re, plain] of STOCK) {
  const m = b.text.match(re);
  if (m) fail('plain-word', `"${m[0]}": use the plain word (${plain}): "…${short(b.text.slice(Math.max(0, m.index - 30)), 70)}"`, b.start);
}

// work files the reader never sees
const wf = body.match(/\btruth\.(?:py|json|mjs)\b/);
if (wf) fail('work-file', `the page mentions ${wf[0]}, a work file the reader cannot see; describe the check in words or show the code`);

// ---------- report ----------
findings.sort((a, b) => (a.level === b.level ? (a.line ?? 0) - (b.line ?? 0) : a.level === 'FAIL' ? -1 : 1));
for (const f of findings) {
  if (quiet && f.level === 'WARN') continue;
  console.log(`${f.level} [${f.rule}]${f.line ? ' line ' + f.line : ''}: ${f.msg}`);
}
const nf = findings.filter((f) => f.level === 'FAIL').length, nw = findings.length - nf;
const proseLine = sentences.length ? ` · prose: ${sentences.length} sentences, ${(proseWords / sentences.length).toFixed(1)} words each on average, ${Math.round((100 * sentences.filter((x) => x.n > 25).length) / sentences.length)}% over 25, ${asides} asides` : '';
console.log(`${nf === 0 ? 'PASS' : 'FAIL'} ${file}: ${nf} fail, ${nw} warn · ${sections.length} spine sections · ${predicts} predictions · ${teachbacks} teach-backs · ${dfns.length} dfn terms${proseLine}. Structure only: truth and teaching are checked by review.`);
process.exit(nf ? 1 : 0);
