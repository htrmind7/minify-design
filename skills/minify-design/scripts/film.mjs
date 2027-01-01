#!/usr/bin/env node
// Show the same screens of both versions side by side.
// node film.mjs <functions.mjs> <out-folder> [--words words.json] [--still] [--gif]
// functions.mjs exports `before`, `after` and `screens`: [{ name, before, after }], where before and after are a path or an async (page) => {}.
// Writes one image per screen, and film.mp4 if ffmpeg is installed (--still: images only, --gif: also film.gif). words.json translates { before, after }.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(path.join(process.cwd(), 'x.js'));
let pw;
for (const m of ['playwright', 'playwright-core', '@playwright/test']) { try { pw = require(m); break; } catch {} }
if (!pw) { console.error('Playwright is missing. Run: npm i -D playwright && npx playwright install chromium'); process.exit(1); }
const argv = process.argv.slice(2), wi = argv.indexOf('--words'), still = argv.includes('--still'), gif = argv.includes('--gif'), [file, out] = argv.filter((x, i) => !x.startsWith('--') && (wi < 0 || i !== wi + 1));
if (!file || !out) { console.error('usage: film.mjs <functions.mjs> <out-folder> [--words words.json] [--still] [--gif]'); process.exit(1); }
const W = { before: 'Before', after: 'After', ...(wi >= 0 ? JSON.parse(fs.readFileSync(argv[wi + 1], 'utf8')) : {}) };
const F = await import(pathToFileURL(path.resolve(file))), url = u => /^\w+:\/\//.test(u) ? u : pathToFileURL(path.resolve(path.dirname(file), u)).href;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'film-')), browser = await pw.chromium.launch(); fs.mkdirSync(out, { recursive: true });

// 1. The same screens, whole pages, both versions at once.
await Promise.all(['before', 'after'].map(async side => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 1000 }, reducedMotion: 'reduce', ...(F.locale ? { locale: F.locale } : {}) }), p = await c.newPage();
  if (F.now) await p.clock.setFixedTime(new Date(F.now));
  for (const [i, s] of F.screens.entries()) {
    const go = s[side] ?? s.path; await p.goto(typeof go === 'string' ? new URL(go, url(F[side])).href : url(F[side]), { waitUntil: 'networkidle' }); if (typeof go === 'function') await go(p);
    await p.waitForTimeout(700); await p.screenshot({ path: path.join(tmp, `${side}-${i}.png`), fullPage: true });
  }
  await c.close();
}));

// 2. Two windows on one sheet. Long pages move down together, each at its own length.
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), src = n => pathToFileURL(path.join(tmp, n)).href;
fs.writeFileSync(path.join(tmp, 'sheet.html'), `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#e9ebec;font:400 26px/1 system-ui,sans-serif;color:#14181b}
.s{display:none;grid-template-columns:900px 900px;gap:0 40px;padding:0 40px}.s.on{display:grid}p{margin:0;height:120px;display:flex;align-items:center;justify-content:space-between}b{font-weight:600}.w{height:920px;overflow:hidden}img{width:900px;display:block}</style>
${F.screens.map((s, i) => `<section class="s"><p>${esc(W.before)}<b>${esc(s.name)}</b></p><p>${esc(W.after)}</p><div class="w"><img src="${src(`before-${i}.png`)}"></div><div class="w"><img src="${src(`after-${i}.png`)}"></div></section>`).join('')}`);
await page.goto(pathToFileURL(path.join(tmp, 'sheet.html')).href, { waitUntil: 'load' });
const show = (i, t) => page.evaluate(([i, t]) => { const all = document.querySelectorAll('.s'); all.forEach((s, k) => s.classList.toggle('on', k === i)); const far = []; all[i].querySelectorAll('.w').forEach(w => { const im = w.firstElementChild, d = Math.min(Math.max(0, im.offsetHeight - 920), 1100); far.push(d); im.style.transform = `translateY(${-d * t}px)`; }); return Math.max(...far); }, [i, t]);
let n = 0; const fps = 20, ease = x => x * x * (3 - 2 * x), frames = [];
for (const i of F.screens.keys()) {
  const far = await show(i, 0); await page.screenshot({ path: path.join(out, `${String(i + 1).padStart(2, '0')}.png`) });
  if (still) continue;
  const f = async d => { const name = path.join(tmp, `f${String(n++).padStart(5, '0')}.jpg`); await page.screenshot({ path: name, type: 'jpeg', quality: 92 }); frames.push([name, d]); };
  await f(far > 40 ? 1.8 : 3); if (far > 40) { const k = Math.round(Math.max(1, far / 500) * fps); for (let j = 1; j <= k; j++) { await show(i, ease(j / k)); await f(1 / fps); } await f(1); }
}
await browser.close();
if (!still) {
  fs.writeFileSync(path.join(tmp, 'list.txt'), frames.map(([x, d]) => `file '${x}'\nduration ${d}`).join('\n') + `\nfile '${frames.at(-1)[0]}'\n`);
  try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-vf', `fps=${fps},format=yuv420p`, '-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart', path.join(out, 'film.mp4')]);
    if (gif) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(out, 'film.mp4'), '-vf', 'fps=10,scale=1200:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=none', path.join(out, 'film.gif')]); } catch (e) { console.error(e.code === 'ENOENT' ? 'ffmpeg is not installed: images only.' : e.message); }
}
fs.rmSync(tmp, { recursive: true, force: true }); console.log(`${F.screens.length} screens in ${out}`);
