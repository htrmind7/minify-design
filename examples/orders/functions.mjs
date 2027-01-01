// Everything the shop can do in Packhouse, carried out on both versions.
export const before = 'before.html', after = 'after.html', now = '2027-03-10T09:00:00';
export const screens = [{ name: 'A back office' }];

const order = (p, id) => p.evaluate(i => JSON.stringify(S.orders.find(o => o.id === i)), id), stat = (p, t) => p.locator('.stat', { hasText: t }).locator('b').innerText();
const say = async (p, r) => (await p.locator('.say').innerText()).match(r)[1], row = (p, id) => p.locator(`[data-id="${id}"]`).first();
const ids = async p => { const r = [], rows = () => p.locator('tr[data-id],.r[data-id]').evaluateAll(l => l.map(x => x.dataset.id)); r.push(...await rows()); while (await p.locator('[data-p="1"]:enabled').count()) { await p.click('[data-p="1"]'); r.push(...await rows()); } return r; };
const search = { before: async (p, q) => { await p.fill('.bar input', q); await p.click('#go'); }, after: (p, q) => p.fill('#find', q) };
const edit = (id, name, v) => ({
  before: async p => { await search.before(p, id); await row(p, id).locator('[data-a=edit]').click(); const f = p.locator(`dialog [name=${name}]`); ['by', 'state'].includes(name) ? await f.selectOption(v) : await f.fill(v); await p.click('text=Save changes'); return order(p, id); },
  after: async p => { await search.after(p, id); const f = row(p, id).locator(`[name=${name}]`); if (['by', 'state'].includes(name)) await f.selectOption(v); else { await f.fill(v); await f.blur(); } return order(p, id); },
});
const filter = s => ({ name: `See the orders that are ${s.toLowerCase()}`, before: async p => { await p.click(`[data-state="${s}"]`); return ids(p); }, after: async p => { await p.click(`[data-state="${s}"]`); return ids(p); } });
const bulk = s => async p => { for (const id of ['1048', '1049']) await p.getByLabel(`Select ${id}`).check(); await p.click(`[data-bulk=${s}]`); return [await order(p, '1048'), await order(p, '1049')]; };
const sorted = k => ({ before: async p => { await p.selectOption('#sort', k); return ids(p); }, after: async p => { await p.click('[data-state=All]'); await p.click(`[data-sort=${k}]`); return ids(p); } });

export default [
  { name: 'Know how many orders to ship', before: p => p.locator('.stat b').first().innerText(), after: async p => (await p.locator('h1').innerText()).match(/\d+/)[0] },
  { name: 'Know how many are late', before: p => stat(p, 'Late'), after: p => say(p, /(\d+) late/) },
  { name: 'Know how many are due today', before: p => stat(p, 'Due today'), after: p => say(p, /(\d+) due/) },
  { name: 'Know the value to ship', before: p => stat(p, 'Value'), after: p => say(p, /(€[\d,]+)/) },
  { name: 'See every order', before: ids, after: async p => { await p.click('[data-state=All]'); return ids(p); } },
  ...['New', 'Packed', 'Shipped', 'Cancelled'].map(filter),
  { name: 'Find an order by customer', before: async p => { await search.before(p, 'duarte'); return ids(p); }, after: async p => { await search.after(p, 'duarte'); return ids(p); } },
  { name: 'Find an order by city', before: async p => { await search.before(p, 'turin'); return ids(p); }, after: async p => { await search.after(p, 'turin'); return ids(p); } },
  { name: 'Sort by customer', ...sorted('who') }, { name: 'Sort by amount', ...sorted('total') }, { name: 'Sort by due date', ...sorted('due') },
  { name: 'Read the city and the note of an order', before: async p => { await row(p, '1051').locator('[data-a=view]').click(); const t = await p.locator('dialog').innerText(); return [t.includes('Porto'), await p.locator('#note').innerText()]; }, after: async p => [(await row(p, '1051').innerText()).includes('Porto'), await row(p, '1051').locator('[name=note]').inputValue()] },
  { name: 'Change the status', show: true, ...edit('1053', 'state', 'Packed') }, { name: 'Change the carrier', ...edit('1055', 'by', 'Courier') }, { name: 'Change the quantity', ...edit('1049', 'qty', '8') }, { name: 'Write a note', ...edit('1058', 'note', 'Leave at the door') },
  { name: 'Refuse a quantity of zero', ...edit('1049', 'qty', '0') },
  { name: 'Pack several orders at once', before: bulk('Packed'), after: bulk('Packed') }, { name: 'Ship several orders at once', before: bulk('Shipped'), after: bulk('Shipped') },
  { name: 'Cancel an order', before: async p => { await row(p, '1048').locator('[data-a=cancel]').click(); await p.click('#sure'); return order(p, '1048'); }, after: async p => { await row(p, '1048').locator('[name=state]').selectOption('Cancelled'); return order(p, '1048'); } },
  { name: 'Recover from a cancel by mistake', before: async p => { await row(p, '1048').locator('[data-a=cancel]').click(); await p.click('text=No, keep it'); return order(p, '1048'); }, after: async p => { await row(p, '1048').locator('[name=state]').selectOption('Cancelled'); await p.click('#undo'); return order(p, '1048'); } },
  { name: 'Export the orders', before: async (p, h) => h.download(p, () => p.click('#csv')), after: async (p, h) => { await p.click('[data-state=All]'); return h.download(p, () => p.click('#csv')); } },
];
