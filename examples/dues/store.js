// The logic and the data. Both versions load this same file: only the interface differs.
const KEY = 'dues', CATS = ['Home', 'Play', 'Learn', 'Health', 'Work'];
const SEED = { budget: 150, currency: '€', dark: false, subs: [
  ['Reel Club', 13.99, 'month', '2026-09-04', 'Play', '', 3], ['Northside Gym', 34.9, 'month', '2026-06-08', 'Health', 'Ends in June, give 30 days notice', 3],
  ['Phone plan', 15.99, 'month', '2026-03-12', 'Home', 'Family line', 0], ['The Morning Ledger', 9.5, 'month', '2026-10-15', 'Learn', '', 0],
  ['Fibre internet', 29.99, 'month', '2025-11-18', 'Home', '', 0], ['Cloud drive', 2.99, 'month', '2026-02-21', 'Work', '200 GB', 0],
  ['Songbird', 10.99, 'month', '2026-01-25', 'Play', 'Shared with Ines', 0], ['Home insurance', 186, 'year', '2026-03-09', 'Home', 'Policy 4471', 14],
  ['Chess school', 60, 'year', '2026-09-20', 'Learn', '', 7], ['Font library', 8, 'month', '2026-05-28', 'Work', '', 0, true],
].map(([name, price, every, date, cat, note, remind, paused], i) => ({ id: i + 1, name, price, every, date, cat, note, remind, paused: !!paused })) };

let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch {} S ||= structuredClone(SEED);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const day = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const today = () => day(new Date());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// The day a subscription is charged in a given month, or null.
const chargedIn = (s, y, m) => {
  const a = parse(s.date), gap = (y - a.getFullYear()) * 12 + m - a.getMonth();
  if (gap < 0 || (s.every === 'year' && gap % 12)) return null;
  return new Date(y, m, Math.min(a.getDate(), new Date(y, m + 1, 0).getDate()));
};
const next = s => { const t = today(); for (let i = 0; ; i++) { const d = chargedIn(s, t.getFullYear(), t.getMonth() + i); if (d && d >= t) return d; } };
const daysTo = s => Math.round((next(s) - today()) / 864e5);
const monthly = s => s.every === 'year' ? s.price / 12 : s.price;
const active = () => S.subs.filter(s => !s.paused);
const sum = (l, f) => l.reduce((n, s) => n + f(s), 0);
const perMonth = () => sum(active(), monthly);
const perYear = () => perMonth() * 12;
const inMonth = (y, m) => active().map(s => ({ s, d: chargedIn(s, y, m) })).filter(x => x.d).sort((a, b) => a.d - b.d);
const leftToPay = () => { const t = today(); return sum(inMonth(t.getFullYear(), t.getMonth()).filter(x => x.d >= t), x => x.s.price); };
const byCat = () => CATS.map(c => [c, sum(active().filter(s => s.cat === c), monthly)]);
const dueSoon = s => !s.paused && s.remind > 0 && daysTo(s) <= s.remind;
const sorters = { date: (a, b) => next(a) - next(b), name: (a, b) => a.name.localeCompare(b.name), price: (a, b) => monthly(b) - monthly(a) };
const put = s => { const i = S.subs.findIndex(x => x.id === s.id); if (i < 0) S.subs.push({ ...s, id: Math.max(0, ...S.subs.map(x => x.id)) + 1 }); else S.subs[i] = s; save(); };
const drop = id => { S.subs = S.subs.filter(s => s.id !== id); save(); };
const money = n => S.currency + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const csv = () => [['name', 'price', 'every', 'next', 'category', 'note', 'remind', 'paused'], ...S.subs.map(s => [s.name, s.price, s.every, iso(next(s)), s.cat, s.note, s.remind, s.paused])].map(r => r.map(v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v).join(',')).join('\n');
const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' })); a.download = 'subscriptions.csv'; a.click(); };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const on = (root, type, sel, fn) => root.addEventListener(type, e => { const t = e.target.closest(sel); if (t) fn(t, e); });
