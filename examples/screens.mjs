// The three demos on one film: node skills/minify-design/scripts/film.mjs examples/screens.mjs out --gif
export const before = 'dues/before.html', after = 'dues/after.html', now = '2027-03-10T14:20:00';
const to = (e, side, click) => async p => { if (e !== 'dues') await p.goto(p.url().replace(/dues\/\w+\.html/, `${e}/${side}.html`)); if (click) await p.click(click); };
const both = (name, e) => ({ name, before: to(e, 'before'), after: to(e, 'after') });
export const screens = [both('A website', 'baths'), both('A back office', 'orders'), both('An app', 'dues')];
