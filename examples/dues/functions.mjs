// Everything Dues can do. Each function is carried out on both versions, through the interface,
// and returns what the person ends up with. Same answer on both sides, or the redesign is not finished.
export const before = 'before.html', after = 'after.html', now = '2027-01-01T10:00:00';

const text = (p, q) => p.locator(q).innerText(), money = s => s.match(/[€$£][\d,]+\.\d\d/)[0], all = (p, q) => p.locator(q).allInnerTexts();
const go = (p, v) => p.click(`[data-v="${v}"]`);
const card = (p, n) => p.locator('.sub', { hasText: n }), row = (p, n) => p.locator('button.row[data-id]', { hasText: n });
const total = { before: async p => { await go(p, 'Dashboard'); return money(await text(p, '#month')); }, after: async p => money(await text(p, '#month')) };
const names = { before: p => all(p, '.sub h3'), after: p => all(p, 'button.row[data-id] b') };
const fill = async (p, v) => { for (const [k, x] of Object.entries(v)) ['every', 'cat', 'remind'].includes(k) ? await p.selectOption(`form [name=${k}]`, x) : await p.fill(`form [name=${k}]`, x); };
const NEW = { price: '48', every: 'year', date: '2027-02-14', cat: 'Learn', remind: '7', note: 'Ends in spring' };
const sorted = a => [...a].sort();
// What the open form holds: proof that every field was kept, not only the visible ones.
const fields = p => p.locator('form').evaluate(f => Object.fromEntries([...new FormData(f)].sort()));

export default [
  { name: 'See the cost per month', before: total.before, after: total.after },
  { name: 'See the cost per year', before: p => text(p, '#year'), after: p => text(p, '#year') },
  { name: 'See what is left to pay this month', before: p => text(p, '#left'), after: p => text(p, '#left') },
  { name: 'See the next four payments', before: async p => (await all(p, '#next b')).join(), after: async p => (await names.after(p)).slice(0, 4).join() },
  { name: 'Add a subscription, every field', show: true,
    before: async p => { await go(p, 'Subscriptions'); await p.click('[data-add]'); await fill(p, { name: 'Pottery', ...NEW }); await p.click('form .btn'); await card(p, 'Pottery').locator('.e').click(); return fields(p); },
    after: async p => { await p.fill('#find', 'Pottery'); await p.click('#add'); await fill(p, NEW); await p.click('text=Save'); await row(p, 'Pottery').click(); return fields(p); } },
  { name: 'Refuse a subscription without a price',
    before: async p => { await p.click('[data-add]'); await p.fill('[name=name]', 'Pottery'); await p.click('form .btn'); return p.evaluate(() => document.querySelector(':invalid[name=price]') && S.subs.length); },
    after: async p => { await p.fill('#find', 'Pottery'); await p.click('#add'); await p.click('text=Save'); return p.evaluate(() => document.querySelector(':invalid[name=price]') && S.subs.length); } },
  { name: 'Change a price', show: true,
    before: async p => { await go(p, 'Subscriptions'); await card(p, 'Gym').locator('.e').click(); await p.fill('[name=price]', '50'); await p.click('form .btn'); return total.before(p); },
    after: async p => { await row(p, 'Gym').click(); await p.fill('[name=price]', '50'); await p.click('text=Save'); return total.after(p); } },
  { name: 'Leave a change without saving',
    before: async p => { await go(p, 'Subscriptions'); await card(p, 'Gym').locator('.e').click(); await p.fill('[name=price]', '50'); await p.click('text=Cancel'); return total.before(p); },
    after: async p => { await row(p, 'Gym').click(); await p.fill('[name=price]', '50'); await p.click('text=Cancel'); return total.after(p); } },
  { name: 'Delete a subscription',
    before: async p => { await go(p, 'Subscriptions'); await card(p, 'Songbird').locator('.d').click(); await p.click('#sure .btn'); return sorted(await names.before(p)); },
    after: async p => { await row(p, 'Songbird').click(); await p.click('text=Delete'); return sorted(await names.after(p)); } },
  { name: 'Recover from a delete by mistake',
    before: async p => { await go(p, 'Subscriptions'); await card(p, 'Songbird').locator('.d').click(); await p.click('#sure .ghost'); return sorted(await names.before(p)); },
    after: async p => { await row(p, 'Songbird').click(); await p.click('text=Delete'); await p.click('text=Undo'); return sorted(await names.after(p)); } },
  { name: 'Pause a subscription', show: true,
    before: async p => { await go(p, 'Subscriptions'); await card(p, 'Gym').locator('.p').click(); return total.before(p); },
    after: async p => { await row(p, 'Gym').click(); await p.click('form >> text=Pause'); return total.after(p); } },
  { name: 'Resume a subscription',
    before: async p => { await go(p, 'Subscriptions'); await card(p, 'Font library').locator('.p').click(); return total.before(p); },
    after: async p => { await row(p, 'Font library').click(); await p.click('form >> text=Resume'); return total.after(p); } },
  { name: 'See which ones are paused',
    before: async p => { await go(p, 'Subscriptions'); await p.selectOption('#stat', 'p'); return names.before(p); },
    after: p => all(p, 'h3 ~ button.row b') },
  { name: 'Search by name',
    before: async p => { await go(p, 'Subscriptions'); await p.fill('#q', 'CL'); return names.before(p); },
    after: async p => { await p.fill('#find', 'CL'); return names.after(p); } },
  { name: 'Show one category',
    before: async p => { await go(p, 'Subscriptions'); await p.selectOption('#cat', 'Play'); return names.before(p); },
    after: async p => { await p.click('[data-c=Play]'); return names.after(p); } },
  ...['name', 'price'].map(k => ({ name: `Sort by ${k}`,
    before: async p => { await go(p, 'Subscriptions'); await p.selectOption('#stat', 'a'); await p.selectOption('#sort', k); return names.before(p); },
    after: async p => { await p.click(`[data-s=${k}]`); return (await names.after(p)).slice(0, 9); } })),
  { name: 'Compare spending by category',
    before: async p => { await go(p, 'Analytics'); return (await all(p, '.cat')).map(t => [t.match(/[A-Z][a-z]+/)[0], money(t)].join(' ')); },
    after: async p => (await all(p, '[data-c]')).map(t => t.trim().split(/\s+/).join(' ')) },
  { name: 'See the payments of another month', show: true,
    before: async p => { await go(p, 'Calendar'); await p.click('[data-m="1"]'); await p.click('[data-m="1"]'); return [await text(p, '#mtot'), await p.locator('.cal div:has(em)').evaluateAll(l => l.map(e => e.dataset.d)), await all(p, '[data-d="9"] em')]; },
    after: async p => { await p.click('[data-m="1"]'); await p.click('[data-m="1"]'); const t = await text(p, '#mtot'), d = await p.locator('button[data-d]').evaluateAll(l => l.map(e => e.dataset.d)); await p.click('button[data-d="9"]'); return [t, d, await names.after(p)]; } },
  { name: 'Know how far the budget is', before: async p => money(await text(p, '#budget')) + /under|over/.exec(await text(p, '#budget')), after: async p => money(await text(p, '#over')) + /under|over/.exec(await text(p, '#over')) },
  { name: 'Be warned when over budget',
    before: async p => { await go(p, 'Settings'); await p.fill('#setbudget', '100'); await p.press('#setbudget', 'Tab'); await go(p, 'Dashboard'); return money(await text(p, '#budget')) + await p.locator('#budget.over').count(); },
    after: async p => { await p.fill('#budget', '100'); await p.press('#budget', 'Tab'); return money(await text(p, '#over')) + await p.locator('#over .now').count(); } },
  { name: 'Be reminded before a payment',
    before: async p => { await go(p, 'Reminders'); return all(p, '#soon b'); },
    after: p => all(p, 'button.row:has(.now) b') },
  { name: 'Read a note', before: async p => { await go(p, 'Subscriptions'); return (await text(p, '.sub:has-text("Gym") p:last-of-type')).replace(/^\W+/, ''); }, after: p => text(p, 'button.row:has-text("Gym") small') },
  { name: 'Change the currency',
    before: async p => { await go(p, 'Settings'); await p.selectOption('#currency', '$'); return total.before(p); },
    after: async p => { await p.selectOption('#currency', '$'); return total.after(p); } },
  { name: 'Switch to dark',
    before: async p => { await go(p, 'Settings'); await p.check('#dark'); return p.evaluate(() => S.dark && !!document.querySelector('.dark')); },
    after: async p => { await p.click('#dark'); return p.evaluate(() => S.dark && !!document.querySelector('.dark')); } },
  { name: 'Export everything',
    before: async (p, h) => { await go(p, 'Settings'); return h.download(p, () => p.click('[data-csv]')); },
    after: (p, h) => h.download(p, () => p.click('#csv')) },
  { name: 'Find everything again after a reload',
    before: async p => { await go(p, 'Subscriptions'); await card(p, 'Gym').locator('.p').click(); await p.reload(); return total.before(p); },
    after: async p => { await row(p, 'Gym').click(); await p.click('form >> text=Pause'); await p.reload(); return total.after(p); } },
];
