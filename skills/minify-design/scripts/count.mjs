#!/usr/bin/env node
// Count what a person has to look at: colours, text sizes, boxes, pictures, words, controls.
// node count.mjs <url> [more urls] [--open "css selector"]... [--list] [--phone] [--json out.json]
// node count.mjs --compare before.json after.json
// --open clicks something first and counts that screen too: one --open per screen. Other addresses are counted as screens too. --list prints every control met.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const argv = process.argv.slice(2), opens = [], opt = {}, pos = [];
for (let i = 0; i < argv.length; i++) { if (argv[i] === '--open') opens.push(argv[++i]); else if (argv[i] === '--json') opt.json = argv[++i]; else if (argv[i].startsWith('--')) opt[argv[i].slice(2)] = true; else pos.push(argv[i]); }
const LINES = [['screens', 'Screens'], ['colours', 'Colours'], ['sizes', 'Text sizes'], ['fonts', 'Typefaces'], ['radii', 'Corner radii'], ['shadows', 'Shadows'], ['gradients', 'Gradients'], ['boxes', 'Boxes'], ['pictures', 'Icons and emoji'], ['controls', 'Controls'], ['words', 'Words']];
if (opt.compare) {
  const [b, a] = pos.map(f => JSON.parse(fs.readFileSync(f, 'utf8')));
  console.log('| | Before | After |\n|---|---:|---:|'); for (const [k, t] of LINES) console.log(`| ${t} | ${b[k]} | ${a[k]} |`);
  process.exit(0);
}
if (!pos[0]) { console.error('usage: count.mjs <url> [more urls] [--open selector]... [--list] [--phone] [--json out.json]'); process.exit(1); }
const require = createRequire(path.join(process.cwd(), 'x.js'));
let pw;
for (const m of ['playwright', 'playwright-core', '@playwright/test']) { try { pw = require(m); break; } catch {} }
if (!pw) { console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium'); process.exit(1); }

const browser = await pw.chromium.launch(), p = await browser.newPage({ viewport: opt.phone ? { width: 390, height: 844 } : { width: 1280, height: 860 } });
await p.goto(/^\w+:\/\//.test(pos[0]) ? pos[0] : pathToFileURL(path.resolve(pos[0])).href, { waitUntil: 'load' }); await p.waitForTimeout(900);
const look = () => p.evaluate(() => {
  const r = { colours: [], sizes: [], fonts: [], radii: [], shadows: [], gradients: [], boxes: 0, pictures: 0, words: 0, controls: [] }, clear = c => /^rgba\(.*, 0\)$|^transparent$/.test(c);
  for (const e of document.querySelectorAll('body, body *')) {
    const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || (!b.width && !b.height) || e.closest('svg') !== (e.tagName === 'svg' ? e : null)) continue;
    const own = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join(' ').trim(), edge = ['Top', 'Right', 'Bottom', 'Left'].filter(k => parseFloat(s[`border${k}Width`]) && !clear(s[`border${k}Color`]));
    if (own) { r.colours.push(s.color); r.sizes.push(s.fontSize); r.fonts.push(s.fontFamily.split(',')[0].replace(/["']/g, '')); r.words += own.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length; r.pictures += (own.match(/\p{Extended_Pictographic}/gu) || []).length; }
    if (!clear(s.backgroundColor)) r.colours.push(s.backgroundColor); edge.forEach(k => r.colours.push(s[`border${k}Color`]));
    if (s.backgroundImage.includes('gradient')) { r.gradients.push(s.backgroundImage); r.colours.push(...s.backgroundImage.match(/rgba?\([^)]*\)/g)); }
    if (s.boxShadow !== 'none') r.shadows.push(s.boxShadow);
    const filled = !clear(s.backgroundColor) || s.backgroundImage !== 'none';
    if (parseFloat(s.borderTopLeftRadius) && (filled || edge.length)) r.radii.push(s.borderTopLeftRadius);
    if (e !== document.body && b.height > 12 && (edge.length === 4 || (filled && !/^(HTML|BODY)$/.test(e.tagName)))) r.boxes++;
    if (/^(IMG|svg|CANVAS|VIDEO)$/.test(e.tagName)) r.pictures++;
    if (e.matches('a[href],button,input,select,textarea,summary,[role=button],[role=tab],[onclick],[contenteditable=true]')) r.controls.push((e.getAttribute('aria-label') || e.labels?.[0]?.innerText || e.innerText || e.placeholder || e.name || e.id || e.tagName).replace(/\s+/g, ' ').trim().slice(0, 60));
  }
  return r;
});
const seen = [await look()];
for (const q of opens) { await p.click(q, { timeout: 5000 }); await p.waitForTimeout(400); seen.push(await look()); }
for (const u of pos.slice(1)) { await p.goto(/^\w+:\/\//.test(u) ? u : pathToFileURL(path.resolve(u)).href, { waitUntil: 'networkidle' }); await p.waitForTimeout(500); seen.push(await look()); }
await browser.close();
const uniq = k => new Set(seen.flatMap(s => s[k])).size, add = k => seen.reduce((n, s) => n + (Array.isArray(s[k]) ? s[k].length : s[k]), 0);
const out = { screens: seen.length, ...Object.fromEntries(['colours', 'sizes', 'fonts', 'radii', 'shadows', 'gradients'].map(k => [k, uniq(k)])), ...Object.fromEntries(['boxes', 'pictures', 'controls', 'words'].map(k => [k, add(k)])) };
if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(out, null, 1));
for (const [k, t] of LINES) console.log(t.padEnd(17), out[k]);
if (opt.list) seen.forEach((s, i) => console.log(`\n${[pos[0], ...opens, ...pos.slice(1)][i]}\n` + [...new Set(s.controls)].map(c => `  ${c}`).join('\n')));
