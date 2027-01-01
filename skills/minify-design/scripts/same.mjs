#!/usr/bin/env node
// Carry out every function on both versions and compare what the person ends up with.
// node same.mjs <functions.mjs> [--phone] [--only "one|two"]
// functions.mjs exports `before` and `after` (URLs, or files next to it), an optional `now`, and a default list of
// { name, before: async (page, h) => result, after: async (page, h) => result }. h.download(page, act) returns a file's text.
// An app with a server: run each version on its own copy of the data, and export `calls` (a RegExp on the URL path, e.g. /^\/api/).
// Every write the interface sends (method, path, body) is then part of the result, so a field lost on the way is caught.
// Questions asked by the browser (confirm, prompt) are accepted, with the exported `answer` as the text.
import { createRequire } from 'node:module';
import { isDeepStrictEqual } from 'node:util';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(path.join(process.cwd(), 'x.js'));
let pw;
for (const m of ['playwright', 'playwright-core', '@playwright/test']) { try { pw = require(m); break; } catch {} }
if (!pw) { console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium'); process.exit(1); }

const argv = process.argv.slice(2), file = path.resolve(argv[0] || ''), phone = argv.includes('--phone'), only = new RegExp(argv.includes('--only') ? argv[argv.indexOf('--only') + 1] : '', 'i');
if (!argv[0] || !fs.existsSync(file)) { console.error('usage: same.mjs <functions.mjs> [--phone] [--only "one|two"]'); process.exit(1); }
const F = await import(pathToFileURL(file)), url = u => /^\w+:\/\//.test(u) ? u : pathToFileURL(path.resolve(path.dirname(file), u)).href;
const h = { download: async (p, act) => { const [d] = await Promise.all([p.waitForEvent('download'), act()]); return fs.readFileSync(await d.path(), 'utf8'); } };
const browser = await pw.chromium.launch();

// A fresh browser profile each time, so that no function leans on what another one left behind.
const run = async (side, f) => {
  if (!f[side]) return { error: 'not written' };
  const ctx = await browser.newContext({ locale: 'en-GB', reducedMotion: 'reduce', ...(phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 860 } }) });
  const p = await ctx.newPage(); p.setDefaultTimeout(5000);
  let crash; p.on('pageerror', e => { crash = e.message; }); p.on('dialog', d => d.accept(F.answer || ''));
  const calls = []; p.on('request', r => { const u = new URL(r.url()); if (F.calls && r.method() !== 'GET' && F.calls.test(u.pathname)) calls.push(`${r.method()} ${u.pathname}${u.search} ${(r.postData() || '').slice(0, 2000)}`.trim()); });
  try {
    if (F.now) await p.clock.setFixedTime(new Date(F.now));
    await p.goto(url(F[side])); let value = await f[side](p, h);
    if (F.calls) { await p.waitForLoadState('networkidle'); if (calls.length) value = { value, calls }; }
    if (crash) return { error: `the page raised an error: ${crash}` };
    const empty = value == null || value === '' || value === false || (Array.isArray(value) && !value.length);
    return empty ? { error: 'returned nothing, so it proves nothing' } : { value };
  } catch (e) { return { error: e.message.split('\n')[0] }; } finally { await ctx.close(); }
};

let lost = 0; const list = F.default.filter(f => only.test(f.name));
for (const f of list) {
  const [b, a] = await Promise.all([run('before', f), run('after', f)]), ok = !b.error && !a.error && isDeepStrictEqual(b.value, a.value);
  if (!ok) lost++;
  console.log(`${ok ? '✓' : '✗'} ${f.name}`);
  if (!ok) for (const [k, r] of [['before', b], ['after', a]]) console.log(`    ${k}: ${r.error || JSON.stringify(r.value)}`);
}
await browser.close();
console.log(`\n${list.length - lost} of ${list.length} functions give the same result${phone ? ' on a phone' : ''}.`);
process.exit(lost || !list.length ? 1 : 0);
