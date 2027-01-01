// Everything a visitor of Harbour Baths can do or find out, carried out on both versions.
export const before = 'before.html', after = 'after.html', now = '2027-03-10T14:20:00';
export const screens = [{ name: 'A website' }];

const txt = async l => (await l.innerText()).replace(/\s+/g, ' ').trim(), sent = p => p.evaluate(() => JSON.stringify({ mails: SENT.mails, bookings: SENT.bookings.map(b => Object.entries(b).sort()) }));
const beforeHours = async (p, pool, day) => { await p.locator('.tabs button', { hasText: pool }).click(); await p.locator('.acc summary', { hasText: day }).click(); const t = await txt(p.locator('.acc details[open] p')); return t.match(/\d+:00/g)?.join('-') || t; };
const afterHours = async (p, pool, day) => { await p.locator('.who button', { hasText: pool }).click(); const s = await p.locator(`[data-d="${day}"] .g span`).allInnerTexts(); return s.join('-'); };
const hours = (pool, day) => ({ name: `Hours of the ${pool.toLowerCase()} on ${day}`, before: p => beforeHours(p, pool, day), after: p => afterHours(p, pool, day) });
const both = (name, f) => ({ name, before: f, after: f });
const lesson = async p => { const f = p.locator('form:has([name=level])'); await f.locator('[name=name]').fill('Ines'); await f.locator('[name=email]').fill('ines@mail.example'); await f.locator('[name=level]').selectOption('Front crawl'); await f.locator('[name=day]').selectOption('Saturday'); await f.locator('[name=time]').selectOption('16:00'); await f.locator('[name=note]').fill('Left shoulder'); await f.locator('button').click(); };

export default [
  { name: 'Know if it is open now, and until when', before: async p => (await beforeHours(p, 'Main pool', 'Wednesday')).split('-')[1], after: async p => (await txt(p.locator('h1'))).match(/\d+:00/)[0] },
  ...[['Main pool', 'Saturday'], ['Learner pool', 'Thursday'], ['Learner pool', 'Sunday'], ['Sauna', 'Monday']].map(x => hours(...x)),
  { name: 'See how many lanes are free now', before: p => txt(p.locator('.crowd .now')), after: async p => (await txt(p.locator('#say'))).match(/^\d/)[0] },
  { name: 'See how many lanes are free later today', before: p => p.locator('.crowd i').allInnerTexts(), after: p => p.locator('.t em').allTextContents() },
  { name: 'Know the water temperature', before: async p => (await txt(p.locator('#temp'))).match(/\d+/)[0], after: async p => (await txt(p.locator('#say'))).match(/(\d+)°/)[1] },
  both('Read the notice', p => txt(p.locator('#notice'))), both('Know what to bring', p => txt(p.locator('#bring'))),
  { name: 'Read every price', before: async p => (await p.locator('.card').allInnerTexts()).map(t => t.match(/€[\d.]+/)[0]), after: async p => (await p.locator('.list .p').allInnerTexts()).map(t => t.match(/€[\d.]+/)[0]) },
  { name: 'Work out the price for a family', before: async p => { await p.fill('#a', '2'); await p.fill('#c', '3'); await p.fill('#r', '1'); await p.click('#calc'); return (await txt(p.locator('.sum'))).match(/€[\d.]+/)[0]; }, after: async p => { await p.fill('#a', '2'); await p.fill('#c', '3'); await p.fill('#r', '1'); return txt(p.locator('#sum')); } },
  { name: 'Book a lesson, every field', show: true, before: async p => { await lesson(p); return [await sent(p), await txt(p.locator('.ok span'))]; }, after: async p => { await lesson(p); return [await sent(p), (await txt(p.locator('#done'))).replace(' Cancel it', '')]; } },
  both('Refuse a lesson without an email', async p => { const f = p.locator('form:has([name=level])'); await f.locator('[name=name]').fill('Ines'); await f.locator('button').click(); return [await p.evaluate(() => !!document.querySelector('[name=email]:invalid')), await sent(p)]; }),
  { name: 'Cancel a lesson just booked', before: async p => { await lesson(p); await p.click('.ok button'); return sent(p); }, after: async p => { await lesson(p); await p.click('#done button'); return sent(p); } },
  both('Hear about changed hours by email', async p => { await p.locator('#news input').fill('ines@mail.example'); await p.locator('#news button').click(); return sent(p); }),
  both('Get directions', p => p.locator('#map').getAttribute('href')), both('Find the bus', p => txt(p.locator('#bus'))), both('Call', p => p.locator('#tel').getAttribute('href')), both('Write', p => p.locator('#mail').getAttribute('href')),
];
